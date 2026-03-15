const puppeteer = require('puppeteer-core');
require('dotenv').config();

// Helper to wait for a random time between min and max ms
const waitRandom = (min = 5000, max = 15000) => {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
};

async function visitProfileAndConnect(profileUrl, firstName, proxyUrl) {
    if (!process.env.OPENCLAW_WS_ENDPOINT) {
        throw new Error('OPENCLAW_WS_ENDPOINT is not defined');
    }

    // Connect to OpenClaw via websockets
    const browser = await puppeteer.connect({
        browserWSEndpoint: `${process.env.OPENCLAW_WS_ENDPOINT}?apiKey=${process.env.OPENCLAW_API_KEY}&proxy=${encodeURIComponent(proxyUrl || '')}`,
    });

    try {
        const page = await browser.newPage();
        
        // Emulate typical viewport and user agent
        await page.setViewport({ width: 1366, height: 768 });
        
        console.log(`Navigating to ${profileUrl}`);
        await page.goto(profileUrl, { waitUntil: 'networkidle2' });

        // Simulate human behavior: random scroll
        console.log('Simulating human behavior: scrolling...');
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, window.innerHeight / 2));
            await waitRandom(1000, 3000);
        }

        // Wait random delay between 5–15 seconds
        console.log('Waiting random delay between 5-15 seconds...');
        await waitRandom(5000, 15000);

        // Scroll back up to look for Connect button
        await page.evaluate(() => window.scrollTo(0, 0));
        await waitRandom(1000, 2000);

        // Try to find the connect button
        const connectButtonSelectors = [
            'button[aria-label^="Connect with"]',
            '.pvs-profile-actions__action.artdeco-button--primary',
            '.pv-s-profile-actions--connect'
        ];

        let connectButton = null;
        for (const selector of connectButtonSelectors) {
            connectButton = await page.$(selector);
            if (connectButton) break;
        }

        if (connectButton) {
            console.log('Found connect button. Clicking...');
            await connectButton.click();
            await waitRandom(2000, 4000);

            // Click "Add a note"
            const addNoteButton = await page.$('button[aria-label="Add a note"]');
            if (addNoteButton) {
                await addNoteButton.click();
                await waitRandom(1000, 2000);

                const note = process.env.CONNECTION_NOTE_TEMPLATE.replace('{firstName}', firstName);
                await page.type('textarea[name="message"]', note, { delay: 50 });
                await waitRandom(2000, 3000);

                // Send the invitation
                const sendButton = await page.$('button[aria-label="Send invitation"]');
                if (sendButton) {
                    await sendButton.click();
                    console.log(`Connection request sent to ${firstName}`);
                }
            } else {
                console.log('Could not find Add a note button, possibly a direct send button.');
            }
            return { success: true, message: 'Connection request sent' };
        } else {
            console.log('Connect button not found. May already be connected or requires more actions.');
            return { success: false, message: 'Connect button not found' };
        }

    } catch (error) {
        console.error('Error during profile visit:', error);
        return { success: false, error: error.message };
    } finally {
        await browser.close();
    }
}

if (require.main === module) {
    const url = process.argv[2];
    const name = process.argv[3];
    if (url && name) {
        visitProfileAndConnect(url, name, process.env.PROXY_URL).then(console.log);
    }
}

module.exports = { visitProfileAndConnect };
