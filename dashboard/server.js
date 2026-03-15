require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Lead = require('../models/Lead');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://root:password@localhost:27017/linkedin_automation?authSource=admin')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// API endpoint for dashboard stats
app.get('/api/stats', async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const connectionsSent = await Lead.countDocuments({ status: { $in: ['REQUEST_SENT', 'CONNECTED', 'MESSAGE_SENT', 'FOLLOWUP_SENT', 'REPLIED'] } });
    const connectionsAccepted = await Lead.countDocuments({ status: { $in: ['CONNECTED', 'MESSAGE_SENT', 'FOLLOWUP_SENT', 'REPLIED'] } });
    const messagesSent = await Lead.countDocuments({ status: { $in: ['MESSAGE_SENT', 'FOLLOWUP_SENT', 'REPLIED'] } });
    const repliesReceived = await Lead.countDocuments({ status: 'REPLIED' });
    
    // For meetings booked, we can track an additional field or status. Let's assume 0 placeholder for now.
    const meetingsBooked = 0;

    res.json({
      totalLeads,
      connectionsSent,
      connectionsAccepted,
      messagesSent,
      repliesReceived,
      meetingsBooked
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve the dashboard HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Dashboard server running on port ${PORT}`);
});
