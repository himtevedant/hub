# 🛡️ Himte Hub | Enterprise Asset Orchestration

![Production Ready](https://img.shields.io/badge/Status-Production--Ready-success?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Architecture](https://img.shields.io/badge/Architecture-Decoupled--Microservices-orange?style=for-the-badge)

**Himte Hub** is a definitive, multi-tenant SaaS engine engineered for the high-throughput generation and distribution of verifiable digital assets. From professional certificates to encrypted event tickets, Himte Hub leverages the power of **React**, **Python Synthesis**, and **Supabase** to deliver absolute scale and cryptographic integrity.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User((User-Client)) -->|React/Vite| Frontend[Frontend Hub]
    Frontend -->|JWT Auth| Supabase[(Supabase Data Layer)]
    Frontend -->|API Request| Backend[Python Synthesis Engine]
    Backend -->|Process| MediaGen[Media Generation Layer]
    MediaGen -->|SMTP Rotation| EmailNodes[SMTP Distribution Hub]
    EmailNodes -->|Deliver| Recipient((Recipient))
```

### Technical Stack
- **Frontend Core:** React 18, Vite, Tailwind CSS, Lucide Icons.
- **Synthesis Engine:** Python 3.9, Flask, OpenCV, Pillow.
- **Data & Security:** Supabase PostgreSQL, Row Level Security (RLS), JWT.
- **Deployment:** Docker & Nginx Reverse Proxy.

---

## 🌟 Key Capabilities
- **Mass Media Synthesis:** Transform massive CSV datasets into high-fidelity assets in seconds.
- **Reputation-Aware SMTP:** Intelligent sender rotation to bypass limits and safeguard domain health.
- **Universal QR Verification:** Cryptographic QR identifiers tethered to every asset for absolute authenticity.
- **Signup Governance:** System-level "Master Switch" to enable or disable public registrations via DB control.

---

## 🚀 Infrastructure Deployment (AWS EC2)

### 1. Host Preparation
Recommended: **t3.medium** (2GB+ RAM) on **Ubuntu 22.04 LTS**.
```bash
# Update and install Docker dependencies
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose -y
sudo systemctl start docker && sudo systemctl enable docker
sudo usermod -aG docker $USER
```

### 2. Orchestration
```bash
git clone [repository_url]
cd "CERTIFICATION SYSTEM"

# Configure localized secrets
nano .env

# Launch production stack
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 🔐 Security & Governance
### Row Level Security
Himte Hub enforces absolute data isolation through **Supabase RLS**. Every database transaction is scoped to the specific `user_id` extracted from the JWT, ensuring zero-knowledge tenant isolation.

### Signup Master Switch
To stop taking new signups, update the `system_configs` table in the `public` schema:
```sql
UPDATE system_configs SET value = 'false'::jsonb WHERE key = 'signups_enabled';
```

---

## 🏆 Engineered by Vedant Himte
Designed and architected by **Vedant Himte** to redefine how organizations manage personalized media distribution.

&copy; 2024 HIMTE HUB | ARCHITECTED EXCELLENCE.
