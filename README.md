# Hire Hero — Credit Hire Lead Qualification & Introducer Platform

A full-stack web application for accident management companies. Small businesses (garages, recovery agents, bodyshops) sign up as **Introducers**, log non-fault accident referrals through a guided form, and earn commission on converted cases.

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, react-hook-form |
| Backend  | Node.js, Express |
| Database | SQLite via Prisma ORM |
| Auth     | JWT (7-day tokens) |
| PDF      | pdfkit |
| Email    | Nodemailer (console preview when no SMTP configured) |

---

## Project Structure

```
Hire-Hero/
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Navbar, StatusBadge, EligibilityBadge, PageWrapper
│   │   ├── context/      # AuthContext (JWT state management)
│   │   ├── lib/          # Axios API client
│   │   └── pages/        # Landing, Login, Register, Dashboard, NewReferral, Admin
│   ├── tailwind.config.js
│   └── vite.config.js    # Proxies /api → localhost:3001
│
├── server/               # Express API
│   ├── src/
│   │   ├── middleware/   # JWT auth + requireAdmin
│   │   ├── routes/       # auth, referrals, admin
│   │   ├── services/     # pdf.js, email.js, eligibility.js
│   │   ├── index.js      # Express entrypoint
│   │   └── seed.js       # Creates default admin account
│   ├── prisma/
│   │   └── schema.prisma
│   └── pdfs/             # Auto-generated PDF files (gitignored)
│
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone and install

```bash
git clone <repo-url>
cd Hire-Hero

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env — the defaults work for local development
```

### 3. Run database migration and seed admin

```bash
cd server
npx prisma migrate dev --name init
node src/seed.js
```

This creates a SQLite database at `server/prisma/dev.db` and seeds an admin account.

### 4. Start the servers

**Terminal 1 — API server (port 3001):**
```bash
cd server
npm run dev
```

**Terminal 2 — React dev server (port 5173):**
```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Default Accounts

| Role     | Email                    | Password        |
|----------|--------------------------|-----------------|
| Admin    | admin@hirehero.co.uk     | HireHero2024!   |

Register new introducer accounts via `/register`.

---

## Features

### Landing Page (`/`)
- Marketing hero section with CTA
- 3-step "how it works" explainer
- Business type showcase
- Trust signals (FCA, GDPR)

### Introducer Registration (`/register`)
- Business name, contact, email, phone, business type, password
- Terms acceptance
- JWT returned on success → immediate login

### Login (`/login`)
- JWT auth → redirects to `/dashboard` (or `/admin` for admins)

### Introducer Dashboard (`/dashboard`)
- Stats: total referrals, pending, converted, estimated earnings
- Referral table with status badges, eligibility badges
- Filter by status
- PDF download links

### New Referral Form (`/referrals/new`)
Multi-step guided form with animated step transitions:

| Step | Data Collected |
|------|----------------|
| 1 — Accident | Date, fault, third party details, police report, description |
| 2 — Client | Name, DOB, address, phone, email, vehicle/insurance status |
| 3 — Vehicle | Reg, make, model, year, damage, recovery status |
| 4 — Summary | Live eligibility score + verdict before submission |

#### Eligibility Scoring (0–100)

| Criterion | Points |
|-----------|--------|
| Client has a vehicle | +20 |
| Vehicle not driveable | +20 |
| No comprehensive insurance | +20 |
| No courtesy car provided | +20 |
| Police report filed | +10 |
| Vehicle recovered | +10 |
| **Client at fault** | **→ Score = 0, RED immediately** |

- **GREEN** (70–100): Eligible – High Confidence  
- **AMBER** (40–69): Potentially Eligible – Review Required  
- **RED** (0–39): Ineligible

### Auto-generated PDF
On submission, a branded PDF referral pack is generated containing:
- Hire Hero header with referral ID and date
- Eligibility verdict banner (colour-coded)
- Introducer details
- Full accident, client, and vehicle data
- Footer with brand/compliance text

### Admin Panel (`/admin`)
Accessible only to `ADMIN` role users:
- Platform-wide stats
- All referrals across all introducers (searchable, filterable)
- Inline row editor: update status, add admin notes, enter fee
- Introducer management table with earnings per account

---

## API Endpoints

### Auth
```
POST   /api/auth/register    Create introducer account
POST   /api/auth/login       Login → JWT
GET    /api/auth/me          Get current user (auth required)
```

### Referrals (auth required)
```
POST   /api/referrals        Submit new referral
GET    /api/referrals        List own referrals
GET    /api/referrals/stats  Own stats (counts + earnings)
GET    /api/referrals/:id    Single referral
```

### Admin (admin auth required)
```
GET    /api/admin/stats          Platform stats
GET    /api/admin/referrals      All referrals (search + filter)
PATCH  /api/admin/referrals/:id  Update status/notes/fee
GET    /api/admin/introducers    All introducers with stats
```

---

## Email Configuration

By default, emails are printed to the console (preview mode). To enable real sending, set SMTP credentials in `server/.env`:

```env
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=yourpassword
EMAIL_FROM="Hire Hero <noreply@hirehero.co.uk>"
ADMIN_EMAIL="admin@hirehero.co.uk"
```

---

## Design

- **Primary colour:** Deep Navy `#0D1B2A`  
- **Accent:** Electric Yellow `#FFD60A`  
- Card-based layout, Inter typeface, Framer Motion page transitions  
- Fully mobile-responsive

---

## Production Build

```bash
# Build frontend
cd client && npm run build

# The /dist folder can be served from a CDN or static host
# Set CLIENT_URL in server/.env to your production domain
# Use a process manager (PM2) for the server
```
