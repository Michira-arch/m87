# M87 Charters (by Messier 87)

Next.js App Router landing page, Supabase persistence layer, and Brevo email alert backend for **M87 Charters** — Nairobi's B2B fleet utilization and private executive charter dispatch network (`https://m87.bld.co.ke`).

## Stack & Structure
- `src/app/layout.tsx` — Self-hosted Google Fonts (`Instrument Serif`, `Manrope`, `IBM Plex Mono`), canonical SEO & Open Graph metadata (`m87.bld.co.ke`), official `/assets/favicon.svg`, and JSON-LD `Organization` schema (`m87@bld.co.ke`).
- `src/app/page.tsx` & `src/components/M87Landing.tsx` — Full-bleed Nairobi hero reel, dual-audience showcase, interactive fleet gallery, animated KES off-peak yield estimator, and validated dual intake forms (`Request a Bus` / `List Your Fleet`).
- `src/app/api/intake/route.ts` — Node.js Route Handler (`POST /api/intake`) validating submissions, saving directly to Supabase (`m87_charter_requests` / `m87_fleet_partners`), sending Formspree-style alert emails to `m87@bld.co.ke`, and recording email delivery status back on the DB row.
- `src/lib/supabase-admin.ts` — Server-only Supabase admin client (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
- `src/lib/email.ts` — Brevo SMTP (`nodemailer`) + Brevo Transactional API v3 fallback dispatcher with Formspree-style HTML + plain-text summaries, clickable phone/WhatsApp links, and `Reply-To` set to the submitter.
- `supabase/migrations/2026112801_m87_charters_intake.sql` — Idempotent Postgres schema with RLS (`service_role` only) for `public.m87_charter_requests` and `public.m87_fleet_partners`.
- `public/assets/` — Official vector logo (`m87-logo.svg`, `favicon.svg`), Nairobi editorial photography, and rock-steady looping ambient reel (`hero-reel.mp4`).

## Environment Variables (Synced to Vercel)
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` — Shared Supabase project credentials
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` — Brevo SMTP relay
- `BREVO_API_KEY` — Automatic Brevo REST API fallback
- `CONTACT_EMAIL` — Destination inbox (`m87@bld.co.ke`)

## Local Development
```bash
npm install
npm run dev
```
