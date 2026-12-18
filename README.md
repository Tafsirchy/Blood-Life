# BLOOD&LIFE (ব্লাড অ্যান্ড লাইফ)

🌍 Live site: [blood-life-drab.vercel.app](https://blood-life-drab.vercel.app/)

A full-stack, bilingual (**বাংলা / English**) national emergency blood dispatch and voluntary donor coordination platform built for Bangladesh.

## 🎯 Project Description

BLOOD&LIFE is a non-profit, full-stack humanitarian web application designed to eliminate broker exploitation and connect hospital patients directly with verified, biologically eligible blood donors in real time. Built with a Next.js 16 App Router frontend and API route backend backed by MongoDB Atlas, the platform integrates prescription triage, hospital surgery blood demand boards, 90-day biological donor cooldown tracking, anti-fraud phone verification, verifiable donation certificates, and enterprise authentication with TOTP 2FA.

## ✨ Implemented Features

### 🌐 Public Features
- **Emergency Transfusion Feed & Dual Search (`/search`)** — Cascading 4-tier Bangladesh geographic search (8 Divisions → 64 Districts → Upazilas → Unions), blood group matching, and protected contact reveal.
- **Hospital Surgery & ICU Demand Board (`/hospitals`)** — Real-time hospital-wise blood requirements, direct unit pledging, attendant phone reveal, and WhatsApp coordination.
- **Verified Voluntary Donor Directory (`/directory`)** — Community donor submissions, eligibility filters, and curated donor export.
- **Anti-Fraud Phone Verifier & Blacklist (`/fraud-shield`)** — Live scam/broker phone lookup, public fraud reporting, and moderator-verified blacklist registry.
- **Clinical Eligibility & Knowledge Hubs (`/clinical-shield`, `/blood-info`)** — Disease/medication deferral guides, blood group compatibility charts, and eligibility calculator.
- **Membership Studio & Public Certificate Verifier (`/membership`, `/verify-cert/[id]`)** — Interactive honor card studio with 6 donation tiers and QR-backed public certificate verification.

### 🔐 Authentication System
- Stateless `jose` HS256 JWT access tokens stored in `httpOnly` cookies paired with MongoDB-persisted **Refresh Token rotation** (`RefreshToken` model).
- Role-based access control (**Donor**, **Requester**, **Volunteer**, **Admin**) enforced by middleware (`proxy`/route guards) and API handlers.
- Email verification, SHA-256 single-use password reset tokens, `tokenVersion` global session revocation, and **Base32 TOTP 2FA** with backup recovery codes.

### 🩸 Core Functionality
- **Emergency SOS Broadcast & Atomic Pledging** — Urgency classification, prescription proof uploads, atomic unit tracking (`$inc`), expiry extensions, and recipient transfusion confirmation.
- **Biological 90-Day Cooldown Engine** — Physiological recovery dial preventing premature donations and automated cooldown completion unlocks via cron jobs (`/api/cron/cooldown-check`).
- **Privacy Shield & Distributed Rate Limiting** — Masked phone numbers (`0171•• •••234`), Upstash Redis REST sliding-window rate guards, and immutable `AuditLog` tracking on sensitive reveals.
- **Multi-Channel Real-Time Dispatch** — Bilingual in-app notification bell, blood-group & district-targeted Resend transactional emails, and VAPID browser Web Push alerts.

### 👤 Dashboards / User Roles
- **Donor Dashboard:** 90-day biological cooldown dial, active pledges, personal donation history ledger, printable/QR-verifiable certificates, and privacy toggles.
- **Requester Dashboard:** Live SOS management, prescription verification status, pledged donor coordination, and transfusion completion confirmation.
- **Volunteer Workbench (`/dashboard/volunteer`):** Prescription zoom/pan verification viewer, approve/reject audit queue, community donor moderation, and fraud report triage.
- **Admin Command Center:** Platform KPI telemetry, user role & account governance, and filterable security `AuditLog` monitoring.

## 🛠️ Technology Stack

### Frontend
- **Framework:** Next.js 16.4.6 (App Router, Turbopack)
- **UI & Styling:** React 19.3.0, Tailwind CSS 4.3.3, Lucide React, `clsx`, `tailwind-merge`
- **Design System:** Clinical Editorial & Civic Dispatch ([`DESIGN.md`](./Blood&Life/DESIGN.md)) with dual-script `Plus Jakarta Sans` + `Hind Siliguri` typography and accessible [`ClinicalDialog`](./Blood&Life/src/components/ui/ClinicalDialog.tsx) modals
- **Localization & PWA:** Bilingual React Context (`bn` / `en`), Service Worker & Web App Manifest (`public/sw.js`, `public/manifest.json`)

### Backend & Security
- **Server:** Next.js App Router Route Handlers (`/api/*`)
- **Database ORM:** Mongoose 9.12.2 (MongoDB Atlas)
- **Security & Auth:** `jose` JWT, `bcryptjs`, `zod` validation, Base32 TOTP 2FA, NoSQL sanitization, and Vercel HTTP security headers
- **Notifications & Media:** Resend API (transactional email), `web-push` (VAPID), Cloudinary (uploads)
- **Rate Limiting & Automation:** Upstash Redis REST API, Vercel Cron endpoints (`/api/cron/*`)

## 📁 Project Structure

```text
Blood-Life/
├── docs/
│   ├── BLOOD_LAGBE_ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md
│   └── task.md
├── Blood&Life/                     # Next.js 16 Application Root (Vercel Root Directory)
│   ├── public/                     # PWA icons, manifest.json, sw.js, static assets
│   ├── scripts/
│   │   └── security-verify.mjs     # Automated security & endpoint verification suite
│   ├── src/
│   │   ├── app/                    # App Router pages, layouts, and /api/* handlers
│   │   ├── components/             # UI modules (brand, certificate, dashboard, donor, home, layout, modals, notifications, requests, search, theme, ui)
│   │   ├── lib/                    # Auth, DB, Bangladesh geo JSON, i18n, notifications, security
│   │   └── models/                 # Mongoose schemas (User, DonationRequest, RefreshToken, AuditLog, etc.)
│   ├── .env.example                # Environment variable template
│   ├── DESIGN.md                   # Clinical Editorial UI/UX specification
│   ├── SECURITY_AUDIT.md           # Security audit & remediation report
│   ├── package.json
│   └── vercel.json                 # Deployment & HTTP security headers
└── README.md
```

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** (`v20+`)
- **npm** (Package manager)
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Upstash Redis** REST database (for distributed rate limiting)
- **API Keys:** Resend (`RESEND_API_KEY`), Cloudinary, and Web Push VAPID keys

### Step 1: Clone and Install
```bash
git clone https://github.com/Tafsirchy/Blood-Life.git
cd "Blood-Life/Blood&Life"
npm install
```

### Step 2: Environment Variables
Create `.env.local` inside `Blood&Life/` based on [`Blood&Life/.env.example`](./Blood&Life/.env.example):
```bash
cp .env.example .env.local
```

### Step 3: Run Development Server
```bash
npm run dev
```
> **Windows Path Note:** If your workspace path contains `&` (e.g., `D:\Blood&Life`), `cmd.exe` may misparse `&` inside `npm run dev`. Start Next.js directly with Node:
> ```powershell
> node ./node_modules/next/dist/bin/next dev
> ```

### Step 4: Production Build & Verification
```bash
node ./node_modules/next/dist/bin/next build
node ./node_modules/typescript/bin/tsc --noEmit
```

## 🗺️ Routes Summary

### Frontend Public Routes
- `/` — Editorial homepage with live transfusion telemetry, urgent queue, availability heatmap, and eligibility calculator
- `/search` — Dual search feed for blood donors and active emergency SOS requests
- `/donate` — 5-step clinical voluntary donor registration workflow
- `/hospitals` — Live hospital surgery and ICU blood demand board
- `/directory` — Verified community donor directory with 4-tier geo filters
- `/fraud-shield` — Scam phone verifier and verified broker blacklist
- `/clinical-shield` — Clinical deferral guide and eligibility disease matrix
- `/blood-info` — Blood group compatibility and clinical donation education
- `/membership` — Donor honor card studio and 6-tier recognition badges
- `/funding` — Community non-profit funding transparency breakdown
- `/requests/[id]` — Individual emergency SOS request detail and pledge page
- `/verify-cert/[id]` — Public QR-backed blood donation certificate verification
- `/about`, `/privacy`, `/terms`, `/offline` — Mission overview, legal policies, and PWA offline fallback

### Authentication & Protected Routes
- `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email` — Complete auth and recovery flows
- `/dashboard` — Role-adaptive cockpit (Donor, Requester, Volunteer, Admin)
- `/dashboard/volunteer` — Prescription inspection and volunteer audit workbench
- `/dashboard/settings` — Profile security, password updates, and TOTP 2FA configuration

## 🔧 Development Workflow
- **Frontend & API URL:** `http://localhost:3000`
- **Health Check Endpoint:** `http://localhost:3000/api/health`
- **Security Suite:** Run `node scripts/security-verify.mjs` inside `Blood&Life/` against a running server to verify auth, rate-limit, and RBAC protections.

## 📊 API Reference
- `/api/auth/*` — Login, register, logout, refresh rotation, email verification, password reset, and 2FA setup/verification
- `/api/requests/*` — Emergency SOS creation, search, prescription verification, pledges, recipient verification, and extensions
- `/api/donors/*` — Donor registration, search, community submissions, rate-limited contact reveal, and curated export
- `/api/hospitals/*` — Live hospital surgical blood demand and inventory endpoints
- `/api/fraud/*` — Fraud report submission, verification, and phone lookup
- `/api/notifications/*` — In-app notification feed and Web Push VAPID subscriptions
- `/api/donations/*` & `/api/certificates/[id]` — Donation log management and verifiable certificate records
- `/api/admin/*` & `/api/cron/*` — Admin user/audit governance and scheduled cooldown/expiry automation

## 🌟 Future Enhancements
- Automated SMS gateway fallback for rural low-connectivity emergency dispatches.
- Real-time hospital blood bank inventory webhook integration.
- Mandatory TOTP 2FA enforcement across all staff accounts (`ENFORCE_STAFF_2FA=true`).

## 📄 License
MIT License — Non-profit humanitarian open-source software.

Empowering voluntary blood donors and emergency medical coordinators across Bangladesh with a fast, transparent, and trustworthy dispatch network.
