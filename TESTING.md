# Testing Guide — Synapse ’27

## Automated Test Suite (Vitest)
Run unit and PostgreSQL integration tests:
```bash
npm test
```

### Coverage Included
- `tests/security-auth.test.ts`:
  - `bcryptjs` password hashing and verification
  - `jose` JWT session signing & validation
  - `SYN27-XXXXXX` ID generation format
  - Role-Based Access Control across all 6 committee roles
  - XSS input sanitization and sliding-window API rate limiting
  - HMAC-SHA256 QR ticket payload signing & verification
  - Razorpay payment & webhook HMAC signature verification
- `tests/integration-db.test.ts`:
  - Seeded PostgreSQL `FestivalConfiguration` and 5 Treasure Islands integrity
  - Atomic pass order fulfillment & duplicate webhook idempotency
  - Database-level unique constraint blocking duplicate QR check-ins

## Production Build & Type Verification
```bash
npm run build
npm run lint
```

## Manual E2E Walkthrough Checklist
1. Register a new participant at `/auth/register`, verify Synapse ID minting, and test email verification link.
2. Sign in at `/auth/login`, open `/events`, select an island on the Treasure Map, open `/events/[slug]`, and create a team crew.
3. Bookmark events on `/schedule` and verify they appear under Personal Schedule in `/portal`.
4. Sign in as a seeded Super Admin account, approve a pass category & price in `/admin`, toggle `Passes Live on Website`, book a pass in `/passes` via Sandbox checkout, view QR ticket in `/portal`, and scan it at `/checkin` (verify second scan is blocked as duplicate!).
5. Submit enquiries on `/contact` and `/sponsors` and inspect them in `/admin` -> `Registrations, Payments & Logs`.
