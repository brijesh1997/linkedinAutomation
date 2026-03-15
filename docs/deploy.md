# Deployment Instructions for AWS EC2

This guide walks you through deploying the LinkedIn B2B Lead Automation stack on an AWS EC2 instance.

## 1. Provision an EC2 Instance
- **Instance Type:** At least `t3.medium` or `t3.large` (2 vCPUs, 4GB RAM minimum to handle n8n, MongoDB, and headless browsers if running OpenClaw locally).
- **OS:** Ubuntu 22.04 LTS.
- **Security Groups:** 
  - Allow SSH (Port 22).
  - Allow HTTP (Port 80) / HTTPS (Port 443) if setting up a reverse proxy.
  - Allow Port 5678 for n8n.
  - Allow Port 8080 for Dashboard.

## 2. Install Dependencies
SSH into your instance and run:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose -y
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
```
*(Log out and back in to apply docker group changes)*

## 3. Clone and Configure
1. Copy the project files (`d:/linkedin-automation`) to your EC2 instance (e.g., using `scp` or a Git repo).
2. Create and configure your `.env` file from the example:
```bash
cp .env.example .env
nano .env
```
Ensure you set your `MONGO_URI`, `OPENAI_API_KEY`, `WEBHOOK_URL`, proxy details, and credentials.

## 4. Run the Stack
Start the services using Docker Compose:
```bash
docker-compose up -d
```
This commands spins up:
- MongoDB (Database)
- n8n (Workflow Orchestration on port 5678)
- Dashboard Server (Port 8080)
- OpenClaw Container (Port 3000)

## 5. Setup n8n Workflow
1. Access n8n at `http://<your-ec2-ip>:5678`.
2. Login with the user/password defined in your `.env`.
3. In the UI, click "Import from File" or copy-paste the contents of `n8n-workflow.json`.
4. Ensure your n8n credentials (OpenAI Node, HTTP requests to OpenClaw/MongoDB) are correctly authenticated in n8n.

## 6. Managing Application State
Always bring down containers using:
```bash
docker-compose down
```
Data in MongoDB and n8n configurations will persist across restarts using the `volumes` declared in `docker-compose.yml`.
