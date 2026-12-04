# Renform (`www.renform.shop`) — Norwegian Home Appliances & Electronics Store

Next.js 15 App Router storefront and `/admin` backoffice for **Renform** (Norway, NOK, Norwegian Bokmål, Stripe Checkout).

## Key Files
- `src/config/store.ts` — Brand name, domain, contact details, Stripe payment & shipping/return policy settings, GMC verification token.
- `src/data/catalog.json` & `src/data/live-catalog.ts` — Complete Norwegian catalog (`255` products / `266` variants across `13` categories), dynamically merged with live `/admin/products` edits stored in Upstash Redis.
- `src/app/api/checkout/route.ts` — Server-side Stripe Checkout Session creator (`NOK`, `NO` shipping, free shipping options, product metadata for admin bestsellers/stock).
- `src/app/api/checkout/confirm/route.ts` & `src/app/api/stripe/webhook/route.ts` — Order verification and instant recording into `/admin/orders` via `recordOrder`.
- `src/components/BrandMarquee.tsx` — Smooth infinite sliding marquee bar with clickable SVG brand wordmarks linking to `/shop?brand=...`.
- `src/app/admin/` & `src/lib/admin/` — Installed Admin Panel Kit (`/admin`), configured via `src/lib/admin/config.json`.
- `src/app/feed.xml/route.ts` — Dynamic Google Merchant Center RSS 2.0 XML product feed (`266` variant `<item>` entries).
- `public/images/products/` — `596` localized product images.

## Environment Variables (see `.env.admin.example`)
- `NEXT_PUBLIC_SITE_URL=https://www.renform.shop`
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=Ffm24SAjisBED8i2s_JyeHnUjo_FThVm7AB9qudNGso`
- `KV_REST_API_URL` & `KV_REST_API_TOKEN` (added automatically via Vercel Storage → Upstash for Redis)
- `ADMIN_PASSWORD` (≥ 10 characters — set in Vercel by owner)
- `ADMIN_SECRET` & `ANALYTICS_SALT` (long random hex strings)
- `STRIPE_SECRET_KEY` & `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (or save directly in `/admin/stripe`)
- `STRIPE_WEBHOOK_SECRET` (optional)
- `RESEND_API_KEY` & `EMAIL_FROM=Renform <support@renform.shop>` (optional)
