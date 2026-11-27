# M87 Charters (by Messier 87)

Editorial, media-led static landing page for **M87 Charters** — Nairobi's B2B fleet utilization and private executive charter dispatch network.

## Project Structure
- `index.html` — Low-text-density, full-bleed editorial layout with SEO metadata, Open Graph tags, JSON-LD `Organization` schema, and dual-audience intake (`Request a Bus` / `List Your Fleet`).
- `styles.css` — Obsidian cinema + warm sandstone palette (`Instrument Serif` + `Manrope` + `IBM Plex Mono`), scroll-triggered clip-path reveals, kinetic utilization ribbon, corridor marquee, and responsive layout.
- `app.js` — Ambient hero reel toggle, scroll parallax, `IntersectionObserver` choreography, animated KES yield estimator, fleet pre-fill, form validation, and prototype lead log.
- `assets/` — Official transparent vector logo (`m87-logo.svg`, `favicon.svg`), custom-generated Nairobi editorial photography (`hero-coach.jpg`, `cabin-interior.jpg`, `fleet-aerial.jpg`, `fleet-van.jpg`, `fleet-coaster.jpg`, `fleet-coach.jpg`), and seamless looping ambient hero video (`hero-reel.mp4`).

## Going Live
1. **Wire Form Submissions:** Set `M87_CONFIG.formEndpoint` at the top of `app.js` to a live POST endpoint (Formspree, Web3Forms, or Google Apps Script). Once set, the local Lead Log auto-hides and submissions POST as JSON.
2. **Deploy:** Drop this directory straight onto **Cloudflare Pages**, **Netlify**, or **Vercel** (zero build step).
