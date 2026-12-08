# SYNAPSE ’27 — Pirates of the Caribbean

Official full-stack web platform for **Synapse ’27**, the annual techno-cultural festival of **Dhirubhai Ambani University (DA-IICT)**, Gandhinagar, Gujarat, India (Proposed Dates: **4–7 March 2027**).

## Key Features

- **Cinematic Maritime Experience**: Rotating antique compass preloader, atmospheric galleon hero backdrop with mouse-based parallax, floating embers, Web Audio API ocean ambience (muted by default), and full `prefers-reduced-motion` support.
- **Six-Chapter Scroll Storytelling**:
  1. **Chapter I — The Departure**: 100vh hero, antique compass countdown timer, and CTAs.
  2. **Chapter II — The Legend**: Ancient parchment historical chronicle (21 years legacy, 50,000+ historical footfall, 30+ events, 4 days, 1M+ reach).
  3. **Chapter III — The Treasure Islands**: Interactive nautical map across 5 themed islands + searchable event grid + shareable event detail pages (`/events/[slug]`) with downloadable rulebooks.
  4. **Chapter IV — The Captain’s Nights**: Pronites showcase (`Night 01`–`Night 04`) with admin-controlled artist reveals.
  5. **Chapter V — The Royal Alliance**: Sponsorship tiers, clean brand-safe logo frames, overview deck download, and enquiry portal.
  6. **Chapter VI — Join the Voyage**: Boarding Passes, harbour directions, and ship-deck footer.
- **Participant Portal (`My Voyage` — `/portal`)**: Unique `SYN27-XXXXXX` ID, individual & crew registrations, invite codes, personalised bookmarked IST schedule, payment history, and cryptographically signed QR boarding passes.
- **Razorpay Sandbox & Live Ticketing (`/passes`)**: Server-side order creation, idempotency keys, HMAC payment signature verification, webhook reconciliation (`/api/payments/webhook`), and duplicate-payment prevention.
- **Harbour Gate QR Check-In (`/checkin`)**: Camera (`BarcodeDetector`) + manual QR/ticket code scanner with duplicate-entry blocking.
- **Role-Based Admin Dashboard (`/admin`)**: RBAC across `SUPER_ADMIN`, `EVENT_COORDINATOR`, `FINANCE_TEAM`, `CONTENT_MANAGER`, and `CHECKIN_VOLUNTEER` with CSV exports and security audit logs.

## Local Setup Instructions

### 1. Prerequisites
- Node.js 20+ (tested on Node 26)
- PostgreSQL 15+ running locally on port `5432`

### 2. Configure Environment & Database
```bash
createdb synapse27
cp .env.example .env
# Edit DATABASE_URL in .env if your local PostgreSQL user/password differs
npm install --legacy-peer-deps
npx prisma generate
npx prisma db push
npm run db:seed
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

> **Note:** Configure initial administrator credentials via `SEED_DEMO_PASSWORD` before running `npm run db:seed`, and rotate all credentials prior to production deployment.
>
> **Transparency Note:** Seeded event listings, team profiles, and sandbox pass flows are clearly labelled as demonstration data. Unconfirmed Pronite artists, sponsors, and pass prices remain hidden until explicitly approved in the Admin Dashboard.
