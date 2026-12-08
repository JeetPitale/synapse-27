# Production Deployment Guide — Synapse ’27

## Recommended Production Stack
- **Application Hosting**: Vercel (Next.js App Router + Serverless/Node Route Handlers)
- **Database**: Managed PostgreSQL (Neon, Supabase, or AWS RDS) with automated daily backups
- **Payment Gateway**: Razorpay (Live API Keys + Webhook Secret)
- **Email Delivery**: SMTP / Resend / Postmark
- **Object Storage**: S3-compatible bucket + CDN for event posters & gallery media

## Step-by-Step Production Checklist

1. **Generate Secrets**:
   - `AUTH_SESSION_SECRET`: 64-character cryptographically random hex string.
   - `QR_SIGNING_SECRET`: Separate 64-character random hex string.
2. **Database & Migrations**:
   - Provision PostgreSQL with SSL (`?sslmode=require`).
   - Run `npx prisma migrate deploy` (using `prisma/migrations/0001_init/migration.sql`).
   - Run initial role & configuration seed or create Super Admin user; change all default demo passwords immediately.
3. **Configure Razorpay**:
   - Set `RAZORPAY_SANDBOX_MODE="false"`.
   - Set `RAZORPAY_KEY_ID`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
   - Register webhook URL `https://<your-domain>/api/payments/webhook` in Razorpay Dashboard for `payment.captured` and `payment.failed`.
4. **Committee Release Controls**:
   - In `/admin`, keep `passesPubliclyEnabled` disabled until official pass prices and benefits are approved.
   - Reveal Pronite artists and approve official Sponsors via `/admin` only after written confirmation.
5. **Security Verification**:
   - Verify HTTPS enforcement, CSP headers in `next.config.ts`, and verify `.env` is never committed to Git.
