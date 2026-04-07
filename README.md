# 🚀 Himte Hub | Personalized Automation Suite

**Himte Hub** is a professional, multi-tenant SaaS platform designed to automate the generation and distribution of personalized media at scale. Whether you're sending 10,000 Certificates, Event Invitations, Wedding Cards, or ID Badges, Himte Hub provides a secure, high-speed engine powered by **React**, **Flask**, and **Supabase**.

---

## 🌟 Key Features
- **Multi-Asset Engine:** Support for Certificates, Invitations, Tickets, and ID Badges.
- **Intelligent SMTP Rotator:** Bypass daily sending limits and maintain domain reputation.
- **Universal QR Verification:** Every generated asset includes a unique, verifiable QR code.
- **Multi-tenancy:** Secure user data isolation using Supabase Row Level Security (RLS).
- **Docker-Ready:** One-command deployment for both local development and production.

---

## 🛠️ AWS Cloud Deployment (EC2 Setup)

Follow these steps to host **Himte Hub** on an **AWS EC2** instance:

### 1. Launch Your Instance
- **OS:** Ubuntu 22.04 LTS (Recommended).
- **Instance Type:** `t3.medium` (Minimum 2GB RAM for media processing).
- **Security Groups:** Allow Inbound traffic on:
  - `80` (HTTP)
  - `443` (HTTPS - if using SSL)
  - `5000` (API)
  - `22` (SSH)

### 2. Install Docker & Docker Compose
Connect to your instance via SSH and run:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose -y
sudo systemctl start docker
sudo systemctl enable docker
# Allow your user to run docker (requires logout/login)
sudo usermod -aG docker $USER
```

### 3. Deploy Himte Hub
```bash
git clone [your-repository-url]
cd "CERTIFICATION SYSTEM"

# Create and configure your environment
nano .env
# Paste your Supabase URL, Key, and Docker info (see .env.example)

# Start the application
docker-compose -f docker-compose.prod.yml up -d --build
```

### 4. Domain & SSL (Nginx Proxy)
To use a custom domain (e.g., `hub.vedanthimte.in`), we recommend installing Nginx on your VPS:
```bash
sudo apt install nginx -y
sudo certbot --nginx -d hub.vedanthimte.in
```

---

## 💻 Local Development
If you want to run the app locally:
```bash
# Frontend
cd frontend
npm install
npm run dev

# Backend
cd backend
pip install -r requirements.txt
python app.py
```

---

### 2. Environment Configuration
Create a `.env` file with your Supabase credentials. **Important:** Keys for the frontend must have the `VITE_` prefix:
```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 🔑 Environment Variables
| Key | Description |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase Anonymous Key |
| `SUPABASE_URL` | Used by the Backend to verify JWTs |
| `SUPABASE_KEY` | Supabase Service Role Key |

---

## 🏆 Built by Vedant Himte
Designed and engineered by **Vedant Himte** to revolutionize personalized media automation.

&copy; 2024 Himte Hub | All Rights Reserved.
