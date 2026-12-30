# Bison Financial Solutions | بایسون

Bilingual Persian/English pre-launch landing page based on the provided Bison brandbook and company copy.

- Responsive RTL/LTR site, original Bison branding, mobile registration with consent.
- Server-side number validation and normalization, uniqueness enforced by D1.
- Password-protected CSV export at /admin (configure the runtime secret ADMIN_KEY).
- Offline design preview: open `preview/index.html` in a browser. This preview deliberately does not collect numbers.
- The static preview includes a six-digit OTP design and an explicitly labelled demo code (123456). It does not send SMS, verify real numbers, or store personal information. The Worker registration endpoint remains the existing non-OTP implementation; a real SMS verification provider and server-side verification must be integrated before deploying a verified registration flow.
- GitHub Pages publishes the self-contained root `index.html`. Run `node scripts/build-preview.mjs` after changing the Worker markup to regenerate both previews.

## Development and deployment

This repository is prepared for Cloudflare Workers and D1, not static GitHub Pages. Data collection requires the Worker and database.

1. Install Node.js, run `npm install` and authenticate Wrangler (`npx wrangler login`).
2. Create a D1 database named `bison-launch` (`npx wrangler d1 create bison-launch`), then replace the placeholder database ID in `wrangler.toml` with its real ID.
3. For local testing, add a strong `ADMIN_KEY` to an untracked `.dev.vars`, apply migrations with `npx wrangler d1 migrations apply DB --local`, then run `npm run dev`.
4. Run `npm test` to check the application behavior.
5. For production, apply migrations with `npx wrangler d1 migrations apply DB --remote`, set a unique strong administrator password with `npx wrangler secret put ADMIN_KEY`, and deploy with `npm run deploy`.
6. Set up bison.trade as a custom domain only after confirming the deployed website and registration flow. Keep the existing domain configuration until then.

Never commit credentials, administrator secrets, or collected phone numbers. Configure an SMS provider and production anti-abuse controls before a public launch. No SMS is currently sent by the waitlist.

## Fonts

Space Grotesk is included for English. Peyda Regular and Peyda Black webfonts were converted from the owner-supplied font files, authorized by the owner for public distribution, and are included as WOFF files in public/assets. The public GitHub Pages HTML embeds these same licensed webfont bytes, so font loading does not depend on network paths. Original TTF source files are not required.
