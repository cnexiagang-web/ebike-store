# Renform (`www.renform.shop`) — Norwegian Home Appliances & Electronics Store

Next.js 15 App Router storefront for **Renform** (Norway, NOK, Norwegian Bokmål, Cash on Delivery / Postoppkrav).

## Key Files
- `src/config/store.ts` — Brand name, domain, contact details, shipping/return policy settings, and GMC verification token.
- `src/data/catalog.json` — Complete Norwegian catalog (`255` products / `266` variants across `13` categories).
- `src/data/products.ts` — Product types, category metadata, and lookup helpers.
- `src/app/feed.xml/route.ts` — Google Merchant Center RSS 2.0 XML product feed (`266` variant `<item>` entries).
- `public/images/products/` — `596` localized product images (normalized file extensions matching actual image bytes).

## Environment Variables
- `NEXT_PUBLIC_SITE_URL=https://www.renform.shop`
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=...`
- `RESEND_API_KEY=...` (optional)
- `EMAIL_FROM=Renform <support@renform.shop>`
- `ORDER_NOTIFY_EMAIL=support@renform.shop`

## Endpoints
- Product feed: `https://www.renform.shop/feed.xml`
- Sitemap: `https://www.renform.shop/sitemap.xml`
- Robots: `https://www.renform.shop/robots.txt`
- Return policy: `https://www.renform.shop/return-policy`
- Shipping policy: `https://www.renform.shop/shipping-policy`
- Payment policy: `https://www.renform.shop/payment-policy`
