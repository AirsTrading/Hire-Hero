# AutoClaimBridge

**Connecting Trade to Claims**

AutoClaimBridge is a full-stack credit hire lead qualification and introducer onboarding platform. Small businesses (garages, recovery agents, bodyshops) register as "Introducers" and submit non-fault accident referrals through a branded portal. The app qualifies each lead, generates a professional PDF referral pack, and notifies all parties by email.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Framer Motion |
| Backend | Node.js + Express |
| Database | SQLite via Prisma ORM |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| PDF | PDFKit |
| Email | Nodemailer |

---

## Project Structure

```
AutoClaimBridge/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Logo, Navbar, Footer, StatusBadge
│   │   ├── context/         # AuthContext (JWT state)
│   │   ├── pages/           # LandingPage, LoginPage, RegisterPage,
│   │   │                    # DashboardPage, NewReferralPage, AdminPage
│   │   └── utils/           # Axios instance with JWT interceptor
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── prisma/
│   │   └── schema.prisma    # SQLite DB schema
│   ├── src/
│   │   ├── controllers/     # authController, referralController, adminController
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── routes/          # auth, introducers, referrals, admin
│   │   ├── services/        # pdfService (PDFKit), emailService (Nodemailer)
│   │   ├── utils/           # eligibility scoring
│   │   ├── seed.js          # Seeds the admin user
│   │   └── index.js         # Express entry point
│   ├── pdfs/                # Generated PDF files (auto-created)
│   └── .env
├── package.json             # Root scripts
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Git

### 1. Clone & Install

```bash
git clone <repo-url>
cd AutoClaimBridge

# Install both server and client dependencies
npm run install:all
```

### 2. Configure Environment Variables

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
# Database
DATABASE_URL="file:./dev.db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000

# SMTP Email (use Gmail App Password or any SMTP provider)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
FROM_EMAIL="noreply@autoclaimbridge.co.uk"
FROM_NAME="AutoClaimBridge"

# Admin credentials (seeded automatically)
ADMIN_EMAIL="admin@autoclaimbridge.co.uk"
ADMIN_PASSWORD="Admin@123!"

# Frontend URL (for email links and CORS)
CLIENT_URL="http://localhost:5173"
```

> **Gmail setup**: Enable 2FA on your Google account, then generate an App Password under Security → App Passwords. Use that as `SMTP_PASS`.

### 3. Database Setup

```bash
npm run db:setup
```

This runs `prisma generate`, `prisma db push` (creates the SQLite DB), and seeds the admin user.

### 4. Start Development Servers

Open two terminals:

**Terminal 1 — Backend:**
```bash
npm run dev:server
# API running at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
npm run dev:client
# App running at http://localhost:5173
```

---

## Environment Variable Guide

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | SQLite file path: `file:./dev.db` | ✅ |
| `JWT_SECRET` | Secret key for signing JWTs — use a long random string in production | ✅ |
| `JWT_EXPIRES_IN` | Token expiry e.g. `7d`, `24h` | ✅ |
| `PORT` | Backend port (default: 5000) | ❌ |
| `SMTP_HOST` | SMTP server hostname | ✅ for email |
| `SMTP_PORT` | SMTP port (587 for TLS, 465 for SSL) | ✅ for email |
| `SMTP_USER` | SMTP username / email address | ✅ for email |
| `SMTP_PASS` | SMTP password / app password | ✅ for email |
| `FROM_EMAIL` | Sender address shown in emails | ✅ for email |
| `FROM_NAME` | Sender name shown in emails | ❌ |
| `ADMIN_EMAIL` | Email for the seeded admin account | ✅ |
| `ADMIN_PASSWORD` | Password for the seeded admin account | ✅ |
| `CLIENT_URL` | Frontend URL for CORS and email links | ✅ |

> Email is non-blocking — the app works without SMTP configured; PDF generation and referral submission will still succeed.

---

## User Roles

| Role | Access |
|------|--------|
| `introducer` | Register, login, submit referrals, view own referrals, download PDFs |
| `admin` | All introducers' referrals, update status, add notes, mark as converted with fee amount |

**Default admin credentials** (set in `.env`):
- Email: `admin@autoclaimbridge.co.uk`
- Password: `Admin@123!`

---

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register new introducer |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | JWT | Get current user |

### Introducer
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/introducers/me` | JWT | Get own introducer profile |
| PUT | `/api/introducers/me` | JWT | Update own profile |

### Referrals
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/referrals` | JWT | Submit new referral (generates PDF) |
| GET | `/api/referrals` | JWT | Get own referrals |
| GET | `/api/referrals/:id` | JWT | Get single referral |
| POST | `/api/referrals/preview-eligibility` | JWT | Preview eligibility score |

### Admin
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/stats` | Admin JWT | Platform-wide stats |
| GET | `/api/admin/referrals` | Admin JWT | All referrals (paginated, filterable) |
| PUT | `/api/admin/referrals/:id` | Admin JWT | Update status, notes, fee |
| POST | `/api/admin/referrals/:id/pdf` | Admin JWT | Regenerate PDF |
| GET | `/api/admin/introducers` | Admin JWT | All introducers with earnings |

---

## Eligibility Scoring

The scoring algorithm awards points from 0–10:

| Criterion | Points |
|-----------|--------|
| Non-fault accident | +3 |
| Has a vehicle | +1 |
| Vehicle not driveable | +2 |
| No courtesy car already | +1 |
| No comprehensive insurance | +1 |
| Third party reg known | +1 |
| Police report filed | +1 |

**Verdicts:**
- Score ≥ 7 → **Qualified** ✅
- Score 4–6 → **Review Required** 🟡
- Score < 4 or client at fault → **Ineligible** ❌

---

## Deployment Notes

### Production Checklist

1. **Change all secrets** — `JWT_SECRET`, `ADMIN_PASSWORD`
2. **Use a real SMTP provider** — SendGrid, Mailgun, Amazon SES, or Postmark recommended for production
3. **Database** — For production, consider migrating from SQLite to PostgreSQL (change `provider` in `prisma/schema.prisma` and update `DATABASE_URL`)
4. **PDFs** — Serve the `/pdfs` folder via a CDN or object storage (S3) in production
5. **HTTPS** — Use a reverse proxy (Nginx/Caddy) with Let's Encrypt
6. **Environment** — Never commit `.env` files; use platform secrets management

### Quick Production Build

```bash
# Build frontend
npm run build:client
# Output: client/dist/ — serve with any static host or Nginx

# Start backend in production
NODE_ENV=production npm run start:server
```

---

## Features Summary

- **Landing Page** — Hero, how-it-works, benefits, trust signals (FCA/GDPR), CTA
- **Introducer Registration** — Business onboarding with welcome email
- **Introducer Dashboard** — Stats, referral table with filters, PDF downloads, earnings tracker
- **Multi-Step Referral Form** — 4-step guided form with live eligibility scoring
- **Auto PDF Generation** — Branded PDF with all referral data generated on submission
- **Admin Panel** — Full referral management, status updates, fee tracking, introducer overview
- **Email Notifications** — Welcome email on registration, confirmation on referral submission
- **JWT Auth** — Secure token-based authentication with role-based access control

---

© AutoClaimBridge | www.autoclaimbridge.co.uk | FCA Compliant | GDPR Registered
