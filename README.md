# BLOOD&LIFE (ব্লাড অ্যান্ড লাইফ)

🌍 Live site: [blood-life-drab.vercel.app](https://blood-life-drab.vercel.app/)

A full-stack, bilingual (**বাংলা / English**) national emergency blood dispatch and voluntary donor coordination platform built for Bangladesh.

## 🎯 Project Description

BLOOD&LIFE is a non-profit, full-stack digital blood logistics platform engineered to connect critical hospital patients directly with verified, biologically eligible voluntary donors in real time—eliminating broker interference in emergency wards. Built as an integrated Next.js 16 App Router monolith with TypeScript, MongoDB Atlas, and an intentional Clinical Editorial design system, the platform unifies SOS emergency broadcasting, hospital surgical blood schedules, 4-tier Bangladesh geographic donor search, 90-day biological recovery tracking, volunteer medical triage, anti-fraud phone verification, verifiable QR donation certificates, and split-token authentication with TOTP 2FA.

## ✨ Implemented Features

### 🌐 Public Features
- **Editorial Homepage & Live Telemetry (`/`)** — Bilingual dispatch hub with live urgent transfusion queue, 64-district availability heatmap, hospital network grid, clinical eligibility calculator, blood compatibility hub, disease deferral shield, rare blood vault, community life fund, and FAQs.
- **Dual Search Feed & 4-Tier Bangladesh Directory (`/search`, `/directory`)** — Combined blood donor and emergency request search with cascading filtering across **8 Divisions → 64 Districts → Upazilas → Unions**, rare blood filtering, rate-limited contact reveal, and community donor onboarding.
- **Hospital Surgery & ICU Demand Board (`/hospitals`)** — Real-time hospital-wise surgery schedules and ICU blood demand tracking with direct blood unit pledging, attendant phone reveal, and WhatsApp coordination.
- **Clinical Donor Registration (`/donate`)** — 5-step clinical onboarding form (`BloodDonorRegistrationForm`) covering identity, donation history, health screening, physical criteria, and consent.
- **Fraud Shield (`/fraud-shield`)** — Live phone-number verifier against confirmed scam/broker reports, public fraud reporting, and verified blacklist ledger.
- **Clinical Deferral & Blood Knowledge Hubs (`/clinical-shield`, `/blood-info`)** — Searchable medical condition/medication deferral matrix and donor/recipient compatibility guides.
- **Honor Membership Studio & Certificate Verifier (`/membership`, `/verify-cert/[id]`)** — HTML5 Canvas-powered donor profile frame generator across 6 recognition tiers and public QR-backed certificate verification (`ProfessionalCertificate`).

### 🔐 Authentication & Security System
- **Split-Token JWT + Refresh Rotation:** Short-lived `15m` `jose` HS256 access JWT (`blood_lagbe_session`) paired with a `7d` rotating `httpOnly` refresh token (`blood_lagbe_refresh`) stored as a SHA-256 hash in MongoDB (`RefreshToken`) with TTL cleanup.
- **Two-Factor Authentication (TOTP 2FA):** RFC 4648 Base32 secret generation, RFC 6238 TOTP validation (`crypto.timingSafeEqual`), AES-256-GCM secret encryption at rest, offline server-side QR PNG generation via `qrcode`, and 8 single-use SHA-256 backup codes.
- **Account Verification & Recovery:** `bcryptjs` (cost 12) password hashing, CSPRNG 6-digit OTP verification (`15m` TTL), timing-safe & enumeration-resistant forgot-password links (`30m` TTL), and `tokenVersion` global session revocation across devices.
- **Edge & API Hardening (`src/middleware.ts`):** CSP (`script-src` stripped of `'unsafe-eval'` in production), HSTS (`includeSubDomains; preload`), COOP, `frame-ancestors 'none'`, 2MB payload size limiter (`413`), and multi-layer CSRF guard (`Sec-Fetch-Site`, `Origin`, `Referer`).

### 🩸 Core Functionality
- **Emergency SOS & Atomic Pledging (`/requests/[id]`)** — Urgent case creation with prescription proof links, urgency tiers (`critical`, `urgent`, `standard`), MongoDB atomic unit decrements (`$inc`), expiry extension, and recipient completion verification.
- **Biological 90-Day Cooldown Engine** — Recovery dial preventing pledges during the 90-day medical recovery period, plus automated unlock & celebratory email/in-app dispatch via `/api/cron/cooldown-check`.
- **Privacy Shield & Distributed Rate Limiting** — Default phone masking (`0171•• •••234`), Upstash Redis REST pipeline (`INCR` + `EXPIRE NX` + `PTTL`) sliding-window limits with in-memory fallback, donor reveal alerts, and immutable `AuditLog` entries.
- **Multi-Channel Real-Time Alert Engine:**
  - **In-App Notification Hub:** Real-time unread count, bilingual alerts, and optimistic read states (`/api/notifications`).
  - **Transactional Email (Resend REST API):** Area-matched & blood-group-targeted dispatch alerts, OTPs, welcome emails, and password alerts.
  - **Web Push (VAPID via `web-push`) & Telegram Broadcast:** Browser push subscriptions (`/api/notifications/subscribe`) plus regional Telegram Bot alert broadcasting (`/lib/notifications/broadcast.ts`).

### 👤 Dashboards / User Roles
- **Donor Dashboard (`/dashboard`):** 90-day physiological recovery dial, active blood pledges, donation history ledger, printable A4/QR honor certificates, and donor availability/privacy toggles.
- **Requester Dashboard (`/dashboard`):** Live SOS case tracking, verification status badges, pledged donor phone/WhatsApp coordination, edit modals, and transfusion completion confirmation.
- **Volunteer Workbench (`/dashboard/volunteer`):** Prescription zoom/pan inspection console, approve/reject verification workflow, community donor moderation, and fraud report triage.
- **Admin Command Center (`/dashboard`):** Live platform metrics, user management (role & account suspension), and filterable severity security `AuditLog` monitor (`SECURITY_AUDIT.md`).
- **Security Settings (`/dashboard/settings`):** Profile management, password rotation, and full TOTP 2FA QR enrollment/disable controls (with optional `ENFORCE_STAFF_2FA=true`).

## 🛠️ Technology Stack

### Frontend
- **Framework:** Next.js `16.4.6` (App Router + Turbopack)
- **UI Library:** React `19.3.0`, TypeScript `^5`
- **Styling & Icons:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react` `1.77.0`, `clsx` `2.1.1`, `tailwind-merge` `3.7.1`
- **Design System & Typography:** Clinical Editorial & Civic Dispatch (`DESIGN.md`), `next/font/google` (`Plus Jakarta Sans` + `Hind Siliguri`), semantic Light/Dark CSS variables, GPU-composited accessible `ClinicalDialog` modals
- **Client State, Graphics & PWA:** React Context Providers (`LanguageContext`, `ThemeProvider`), custom hooks (`useEmergencyCountdown`), native `fetch`, HTML5 Canvas 2D API (honor frame studio), Service Worker (`public/sw.js`), Web App Manifest (`public/manifest.json`)

### Backend & Database
- **Runtime & API Layer:** Next.js App Router Route Handlers (`/api/*`) + Edge/Node Middleware (`src/middleware.ts`)
- **Database & ODM:** MongoDB Atlas via Mongoose `9.12.2` (11 models: `User`, `DonorRegistration`, `DonationRequest`, `CommunityDonorSubmission`, `HospitalInventory`, `TransfusionLog`, `FraudReport`, `Notification`, `PushSubscription`, `RefreshToken`, `AuditLog`) + `node:dns` (`8.8.8.8`, `1.1.1.1`) SRV resolver resilience
- **Authentication, Crypto & Validation:** `jose` `6.2.18` (HS256 JWT), `bcryptjs` `3.0.3`, Node `crypto` (AES-256-GCM, SHA-256, RFC 6238 TOTP, HMAC-SHA256 webhooks), `qrcode` `1.5.4`, `zod` `4.6.7`
- **Messaging & Alerting:** Resend REST API (transactional & batch email), `web-push` `4.0.0` (VAPID Web Push), Telegram Bot API (`broadcast.ts`), optional SIEM webhook alerting (`securityMonitor.ts`)
- **Rate Limiting & Hosting:** Upstash Redis REST API (with in-memory fallback), Vercel (`vercel.json` headers & serverless build), Cloudinary URL support for prescription proofs

## 📁 Project Structure

```text
Blood-Life/
├── docs/
│   ├── BLOOD_LAGBE_ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md
│   └── task.md
├── Blood&Life/                     # Next.js 16 Application Root (Vercel Root Directory)
│   ├── public/
│   │   ├── Asset/
│   │   ├── manifest.json           # PWA configuration
│   │   └── sw.js                   # Service worker (offline cache & Web Push listener)
│   ├── scripts/
│   │   └── security-verify.mjs     # 26-check automated security regression suite
│   ├── src/
│   │   ├── middleware.ts           # CSP/HSTS headers, 2MB guard, CSRF guard, RBAC & 2FA redirect
│   │   ├── app/                    # App Router pages & REST API route handlers (/api/*)
│   │   ├── components/
│   │   │   ├── brand/              # BloodLagbeLogo lockup & smooth scroll-to-top
│   │   │   ├── certificate/        # Printable ProfessionalCertificate with QR validation
│   │   │   ├── dashboard/          # Donor, Requester, Volunteer & Admin cockpits
│   │   │   ├── donor/              # 5-step BloodDonorRegistrationForm
│   │   │   ├── home/               # 14 editorial landing sections
│   │   │   ├── layout/             # Bilingual responsive Navbar
│   │   │   ├── modals/             # EmergencyEntryModal alert banner
│   │   │   ├── notifications/      # Real-time NotificationBell drawer
│   │   │   ├── requests/           # SosBroadcastModal request dispatcher
│   │   │   ├── search/             # DualSearchFeed (Donors & SOS Requests)
│   │   │   ├── theme/              # ThemeProvider & ThemeToggle
│   │   │   └── ui/                 # GPU-composited accessible ClinicalDialog shell
│   │   ├── lib/
│   │   │   ├── auth/               # JWT signing/verification & RefreshToken session helpers
│   │   │   ├── constants/          # Bangladesh hospitals dataset
│   │   │   ├── geo/                # Offline Bangladesh divisions/districts/upazilas/unions JSON
│   │   │   ├── hooks/              # useEmergencyCountdown hook
│   │   │   ├── i18n/               # Bilingual context & bn/en dictionaries
│   │   │   ├── notifications/      # Resend email, templates, dispatcher, Web Push, Telegram
│   │   │   ├── security/           # Upstash rateLimiter, TOTP, OTP, Zod validators, securityMonitor
│   │   │   ├── badges.ts           # 6-tier donor recognition progression
│   │   │   ├── clinicalDiseases.ts # Medical eligibility deferral dataset
│   │   │   └── db.ts               # Mongoose singleton & SRV DNS fallback
│   │   ├── models/                 # 11 Mongoose schemas & indexes
│   │   └── types/                  # Shared TypeScript domain interfaces
│   ├── .env.example                # Environment variable template
│   ├── DESIGN.md                   # Clinical Editorial UI/UX specification
│   ├── SECURITY_AUDIT.md           # Security audit & Phase 5 hardening report
│   ├── next.config.ts              # Turbopack CSS rules, security flags
│   ├── package.json
│   └── vercel.json                 # Vercel build & edge security headers
└── README.md
```

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** `v20+` and **npm**
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Upstash Redis** REST endpoint (recommended for persistent serverless rate limiting)
- **API Keys:** Resend (`RESEND_API_KEY`), Web Push VAPID keys (`npx web-push generate-vapid-keys`), and optional Telegram Bot / Cloudinary / Security Webhook credentials

### Step 1: Clone and Install
```bash
git clone https://github.com/Tafsirchy/Blood-Life.git
cd "Blood-Life/Blood&Life"
npm install
```

### Step 2: Environment Variables
Copy [`Blood&Life/.env.example`](./Blood&Life/.env.example) to `.env.local` inside `Blood&Life/` and configure your values:
```bash
cp .env.example .env.local
```

Core variables:
- `MONGODB_URI` — MongoDB Atlas connection string
- `AUTH_SECRET`, `JWT_SECRET` — 64-char random hex secrets (`NODE_ENV=production` fails closed below 32 chars)
- `CRON_SECRET` — Secret bearer token protecting `/api/cron/*`
- `NEXT_PUBLIC_APP_URL` — Canonical app URL (`http://localhost:3000` locally, your domain in production)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — Distributed rate limiting
- `RESEND_API_KEY`, `EMAIL_FROM` — Transactional & targeted donor emails
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_EMAIL` — Browser Web Push notifications
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Media configuration
- `ENFORCE_STAFF_2FA`, `SECURITY_ALERT_EMAIL`, `SECURITY_WEBHOOK_URL`, `SECURITY_WEBHOOK_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` — Optional Phase 5 security alerting & Telegram dispatch

### Step 3: Run Development Server
```bash
npm run dev
```
> **Windows Path Note:** If your local folder path contains `&` (e.g., `D:\Blood&Life`), `cmd.exe` may misparse `&` in `npm run dev`. Start Next.js directly via Node:
> ```powershell
> node ./node_modules/next/dist/bin/next dev
> ```

### Step 4: Production Build & Verification
```bash
node ./node_modules/next/dist/bin/next build
node ./node_modules/typescript/bin/tsc --noEmit
node scripts/security-verify.mjs http://localhost:3000
```

## 🗺️ Routes Summary

### Frontend Public Routes
- `/` — Editorial homepage with live transfusion queue, district availability heatmap, and eligibility tools
- `/search` — Dual search feed for eligible blood donors and active SOS emergency requests
- `/donate` — 5-step clinical voluntary donor registration workflow
- `/hospitals` — Live hospital-wise surgical and ICU blood demand board with pledging
- `/directory` — Verified community donor directory with 4-tier geo filtering and export
- `/fraud-shield` — Suspect phone number verifier, scam reporting, and verified blacklist ledger
- `/clinical-shield` — Searchable clinical eligibility & medical condition deferral directory
- `/blood-info` — Blood group compatibility chart and safe donation handbook
- `/membership` — Interactive Canvas honor card studio and 6-tier recognition badges
- `/funding` — Transparent community non-profit funding overview
- `/requests/[id]` — Dedicated emergency request case page with blood pledging and contact details
- `/verify-cert/[id]` — Public QR-verified blood donation certificate lookup
- `/about`, `/privacy`, `/terms`, `/offline` — Mission statement, legal policies, and PWA offline fallback

### Authentication & Protected Routes
- `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email` — Complete authentication, OTP verification, 2FA login challenge, and password recovery flows
- `/dashboard` — Role-based command cockpit (Donor, Requester, Volunteer, Admin)
- `/dashboard/volunteer` — Medical prescription inspection and volunteer verification workbench
- `/dashboard/settings` — Password change, profile security, and TOTP 2FA QR enrollment/management

## 🔧 Development Workflow
- **Frontend & API URL:** `http://localhost:3000`
- **Health Telemetry Endpoint:** `http://localhost:3000/api/health` (verifies MongoDB connection latency and live counts)
- **Vercel Deployment:** Import `Tafsirchy/Blood-Life`, set **Root Directory** to `Blood&Life`, configure production environment variables from `.env.example`, and redeploy without build cache whenever updating `NEXT_PUBLIC_*` keys.

## 📊 API Reference
- `/api/auth/*` — `register`, `verify-email`, `resend-verification`, `login`, `logout`, `refresh`, `me`, `forgot-password`, `reset-password`, `change-password`, and `2fa/*` (`setup`, `enable`, `disable`, `verify-login`)
- `/api/requests/*` — `create`, `search`, and `[id]` (`GET`, `verify`, `pledge`, `recipient-verify`, `extend`)
- `/api/donors/*` — `register`, `register/[id]`, `search`, `community`, `community/[id]`, `export-email`, and `[id]/contact` (rate-limited contact reveal)
- `/api/hospitals/*` — `demand`, `inventory`, and `inventory/[id]`
- `/api/donations/*` & `/api/certificates/[id]` — Personal donation tracking and verified certificate lookup
- `/api/fraud/*` — Public fraud search/submission and moderator verification (`fraud/[id]`)
- `/api/notifications/*` — Bilingual notification feed (`/api/notifications`) and VAPID subscriptions (`/api/notifications/subscribe`)
- `/api/users/profile` & `/api/geo/bangladesh` — User profile preferences and Bangladesh geographic cascading lookup
- `/api/admin/*` & `/api/cron/*` — `admin/users`, `admin/users/[id]`, `admin/logs`, `cron/cooldown-check`, and `cron/requests-expiry`
- `/api/health` — Database latency and platform operational status

## 🌟 Future Enhancements
- Automated SMS gateway fallback for rural, low-connectivity emergency donor dispatches.
- Direct hospital blood bank inventory synchronization webhooks.
- Mandatory production staff TOTP 2FA policy enforcement (`ENFORCE_STAFF_2FA="true"`).

## 📄 License
MIT License — Non-profit humanitarian software. Commercialization of blood donations or charging patients for donor access is strictly prohibited.

Empowering voluntary blood donors, hospital coordinators, and patients across Bangladesh with a fast, transparent, and trustworthy emergency dispatch network.
