# DevTrack — Collaborative Project & Issue Tracker (MERN + Docker + CI/CD)

## Local Development
1. **Backend:**
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run dev
   ```
2. **Frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```



## Run with Docker Compose
```bash
docker compose up -d --build
```
- Frontend: `http://localhost`
- Backend API: `http://localhost:5000/api/health`

## Cloud Deployment (GitHub Actions -> AWS EC2)
Add these GitHub Repository Secrets:
- `SERVER_HOST`: Your EC2 public IP
- `SERVER_USER`: `ubuntu` (or `ec2-user`)
- `SERVER_SSH_KEY`: Your private `.pem` SSH key
# DevTrack
