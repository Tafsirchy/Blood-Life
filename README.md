# BLOOD&LIFE (ব্লাড অ্যান্ড লাইফ)

**National Emergency Blood Dispatch Network for Bangladesh · জাতীয় জরুরি রক্তদান নেটওয়ার্ক**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6_Turbopack-000000?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.3.0-149ECA?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/atlas)
[![Live Demo](https://img.shields.io/badge/Vercel-Live_App-C8102E?style=flat-square&logo=vercel)](https://blood-life-drab.vercel.app)

**BLOOD&LIFE** is a non-profit, bilingual (**বাংলা / English**) digital blood logistics and emergency dispatch platform built for Bangladesh. It connects critical hospital patients directly with verified, biologically eligible voluntary donors in real time—eliminating broker exploitation and streamlining hospital blood coordination.

> **Live Deployment:** [blood-life-drab.vercel.app](https://blood-life-drab.vercel.app)  
> **App Root Directory:** [`Blood&Life/`](./Blood&Life)

---

## Core Features

### Emergency Dispatch & Donor Coordination
- **Emergency SOS Broadcast (`/search`, `/requests/[id]`):** Post urgent transfusion requests with blood group, units needed, hospital details, clinical reason, prescription proof, and surgery window. Supports real-time pledges, atomic unit decrements, recipient verification, and expiry extension.
- **Hospital Surgery & Demand Board (`/hospitals`):** Live hospital-wise surgical and ICU blood schedules across Bangladesh with unit pledge tracking, attendant phone reveal, and WhatsApp coordination.
- **Dual Search Feed & 4-Tier Bangladesh Geo Directory (`/search`, `/directory`):** Cascading filtering across **8 Divisions → 64 Districts → Upazilas → Unions**, blood group matching, rare blood vaults, and verified voluntary community donor submissions.
- **5-Step Clinical Donor Registration (`/donate`):** Comprehensive donor onboarding covering personal identity, donation history, health screening, eligibility checks, and consent.
- **Biological 90-Day Cooldown Engine (`/dashboard`):** Tracks donor recovery cycles and automatically unlocks availability after day 90 via `/api/cron/cooldown-check` with celebratory email and in-app notifications.

### Clinical Verification, Anti-Fraud & Recognition
- **Volunteer Medical Triage Workbench (`/dashboard/volunteer`):** Interactive prescription and ticket inspection (zoom/pan viewer) allowing coordinators to verify genuine requests or reject fraudulent claims with auditable reason logs.
- **Fraud Shield (`/fraud-shield`):** Instant phone-number verification against confirmed broker/scam reports, public fraud reporting, and community blacklist directory.
- **Clinical Eligibility Shield & Knowledge Hub (`/clinical-shield`, `/blood-info`):** Searchable disease/medication deferral guide, compatibility charts, and interactive eligibility calculator.
- **Honor Membership Studio & Verifiable Certificates (`/membership`, `/verify-cert/[id]`):** 6-tier donor progression system, downloadable QR-backed donation certificates, and custom social badge frame generator.

### Role-Based Cockpits (`/dashboard`)
| Role | Capabilities |
| :--- | :--- |
| **Public / Guest** | Browse SOS requests, hospital schedules, directory (masked phones), clinical eligibility tools, and verify certificates. |
| **Donor** | Manage 90-day recovery dial, pledge to active requests, log donations, export/verify certificates, and configure privacy/notifications. |
| **Requester / Patient** | Broadcast SOS cases, review pledged donors, reveal donor contacts under rate guard, and confirm completed transfusions. |
| **Volunteer** | Audit pending prescriptions, moderate community donor submissions, and triage fraud reports. |
| **Admin** | Full platform telemetry, user role & status governance, and security `AuditLog` monitoring dashboard. |

---

## Security & Notification Architecture

- **Authentication & Session Security:**
  - `jose` JWTs in `httpOnly` cookies paired with database-persisted **Refresh Token rotation** (`RefreshToken` model) and `tokenVersion` global session revocation on password change/reset.
  - **TOTP 2FA** (Base32 QR enrollment & backup recovery codes) configurable in `/dashboard/settings`.
  - Strict Zod input validation, NoSQL operator sanitization, enumeration-safe forgot-password/verification flows, and HTTP security headers configured in [`Blood&Life/vercel.json`](./Blood&Life/vercel.json).
- **Privacy Shield & Distributed Rate Limiting:**
  - Donor contact numbers are masked by default and rate-limited (`Upstash Redis REST` with fallback limiter), logging every contact reveal into `AuditLog` and alerting the donor.
- **Multi-Channel Real-Time Notifications:**
  - **In-App Bell Hub:** Bilingual notifications with unread counter and optimistic read updates (`/api/notifications`).
  - **Targeted Transactional Email (Resend):** Blood-group and area-matched dispatch alerts, OTPs, and cooldown completion emails.
  - **Web Push (VAPID):** Browser push notifications via `/api/notifications/subscribe`.

---

## Design System (`DESIGN.md`)

The interface follows the **Clinical Editorial & Civic Dispatch** system defined in [`Blood&Life/DESIGN.md`](./Blood&Life/DESIGN.md):
- **Dual-Script Typography:** `Plus Jakarta Sans` (English UI/tabular numerals) and `Hind Siliguri` (Bengali copy) configured in [`Blood&Life/src/app/layout.tsx`](./Blood&Life/src/app/layout.tsx).
- **Light & Dark Theme Tokens:** Semantic surface, border, and crimson dispatch variables (`--bg-main`, `--bg-surface`, `--brand-primary`) in [`Blood&Life/src/app/globals.css`](./Blood&Life/src/app/globals.css).
- **Accessible GPU-Composited Dialogs:** Shared [`ClinicalDialog`](./Blood&Life/src/components/ui/ClinicalDialog.tsx) primitive with focus trapping, Escape dismissal, dual viewport scroll locking, and smooth compositor scrolling.

---

## Repository Structure

```text
Blood-Life/
├── README.md
├── docs/
│   ├── BLOOD_LAGBE_ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md
│   └── task.md
└── Blood&Life/                     # Next.js 16 Application Root (Vercel Root Directory)
    ├── DESIGN.md                   # Clinical Editorial UI/UX specification
    ├── SECURITY_AUDIT.md           # End-to-end security audit & verification log
    ├── vercel.json                 # Deployment & HTTP security headers
    ├── .env.example                # Environment variable template
    └── src/
        ├── app/                    # App Router pages & REST API handlers (/api/*)
        ├── components/             # UI modules (home, dashboard, search, donor, modals, ui)
        ├── lib/                    # Auth, MongoDB, geo data, i18n, notifications, security
        └── models/                 # Mongoose schemas (User, DonationRequest, AuditLog, etc.)
```

---

## Getting Started (Local Development)

### 1. Prerequisites
- **Node.js** `20+`
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Resend API Key** (transactional emails), **Upstash Redis** (distributed rate limiting), **Cloudinary** (uploads), and **VAPID Keys** (web push)

### 2. Install & Configure Environment
```bash
cd "Blood&Life"
npm install
cp .env.example .env.local
```

Populate `.env.local` using [`Blood&Life/.env.example`](./Blood&Life/.env.example):
```env
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/blood-life?retryWrites=true&w=majority"
AUTH_SECRET="<minimum_32_char_random_hex>"
JWT_SECRET="<minimum_32_char_random_hex>"
CRON_SECRET="<random_secret>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

UPSTASH_REDIS_REST_URL="https://<your-endpoint>.upstash.io"
UPSTASH_REDIS_REST_TOKEN="<your-token>"

RESEND_API_KEY="re_..."
EMAIL_FROM="BLOOD&LIFE Emergency <onboarding@resend.dev>"

NEXT_PUBLIC_VAPID_PUBLIC_KEY="<vapid-public-key>"
VAPID_PRIVATE_KEY="<vapid-private-key>"
VAPID_EMAIL="mailto:contact@bloodandlife.org"

CLOUDINARY_CLOUD_NAME="<cloud-name>"
CLOUDINARY_API_KEY="<api-key>"
CLOUDINARY_API_SECRET="<api-secret>"

ENFORCE_STAFF_2FA="false"
```

### 3. Run Locally
```bash
# Inside Blood&Life/
npm run dev
```

> **Windows Note:** If your local folder path contains `&` (such as `D:\Blood&Life`), PowerShell/CMD `npm run dev` may misparse `&`. Launch Next.js directly with Node:
> ```powershell
> node ./node_modules/next/dist/bin/next dev
> ```

### 4. Production Build & Type Check
```bash
node ./node_modules/next/dist/bin/next build
node ./node_modules/typescript/bin/tsc --noEmit
```

---

## Deploying to Vercel

1. Import the GitHub repository (`Tafsirchy/Blood-Life`) into Vercel.
2. Set the Vercel **Root Directory** to `Blood&Life`.
3. Add all required environment variables from [`Blood&Life/.env.example`](./Blood&Life/.env.example) under **Settings → Environment Variables** (generate fresh `AUTH_SECRET`, `JWT_SECRET`, and `CRON_SECRET` for production, and set `NEXT_PUBLIC_APP_URL` to your production domain).
4. Redeploy with build cache disabled after updating any `NEXT_PUBLIC_*` variable.

---

## License & Humanitarian Policy

This software is provided for non-profit humanitarian emergency response. Commercializing blood donations or charging patients for donor access is strictly prohibited.
