# M87 Charters (by Messier 87)

Next.js App Router landing page & intake API for **M87 Charters** — Nairobi's B2B fleet utilization and private executive charter dispatch network (`https://m87.bld.co.ke`).

## Stack & Structure
- `src/app/layout.tsx` — Self-hosted Google Fonts (`Instrument Serif`, `Manrope`, `IBM Plex Mono`), canonical SEO & Open Graph metadata (`m87.bld.co.ke`), and JSON-LD `Organization` schema (`m87@bld.co.ke`).
- `src/app/page.tsx` & `src/components/M87Landing.tsx` — Full-bleed Nairobi hero reel, dual-audience showcase, interactive fleet gallery, animated KES off-peak yield estimator, and validated dual intake forms (`Request a Bus` / `List Your Fleet`).
- `src/app/api/intake/route.ts` — Server-side intake API (`POST /api/intake`) issuing reference IDs (`M87-REQ-XXXX` / `M87-FLT-XXXX`), logging structured leads to Vercel Runtime Logs, and optionally forwarding directly to `m87@bld.co.ke`.
- `public/assets/` — Official vector logo (`m87-logo.svg`, `favicon.svg`), Nairobi editorial photography, and rock-steady looping ambient reel (`hero-reel.mp4`).

## Local Development
```bash
npm install
npm run dev
```

## Optional Email Delivery Env Vars (Vercel)
By default, `/api/intake` validates, generates a reference ticket, logs every submission to Vercel Runtime Logs, and offers a 1-click pre-filled `mailto:m87@bld.co.ke` copy. To also auto-email `m87@bld.co.ke` on every submission, add in Vercel Project Settings -> Environment Variables:
- `RESEND_API_KEY` — Resend API key (optional `RESEND_FROM`, e.g. `M87 Dispatch <dispatch@bld.co.ke>`)
- `CONTACT_EMAIL` — Defaults to `m87@bld.co.ke`
- Or `LEAD_WEBHOOK_URL` — Any webhook endpoint (Formspree, n8n, Make, Google Apps Script)

## Custom Domain (`m87.bld.co.ke` via Cloudflare)
1. In Vercel -> Project Settings -> Domains, add `m87.bld.co.ke`.
2. In Cloudflare DNS for `bld.co.ke`, create a `CNAME` record for `m87` pointing to the Vercel CNAME target (`cname.vercel-dns.com`, DNS-only / grey cloud during SSL verification).
