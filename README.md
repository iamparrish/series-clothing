# SERIES Clothing — 3D Virtual Rack E-Commerce Storefront

Interactive 3D streetwear studio built with **Next.js (TypeScript)**, **React Three Fiber**, **Three.js**, **GSAP**, and **Zustand**, synced with the live **seriesclothing.com** WooCommerce catalogue (42 products) and local downloaded assets.

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local`** from `.env.example`:
   ```bash
   copy .env.example .env.local
   ```
   Fill in your keys when ready (see *Connecting Live Payments & WooCommerce* below). Without keys, the storefront runs with the full 42-product catalogue, persistent cart, `WELCOME10` promo code, and clearly labelled **Test Mode** checkout.
3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. **Production build:**
   ```bash
   npm run build
   npm start
   ```

---

## Editing or Adding Products (Without Touching 3D Code)

All 42 products live in **`src/data/catalog.ts`** (`CATALOG_PRODUCTS`).

To add or edit a product:
1. Place its original gallery photos in `public/images/products/<your-slug>/`.
2. Place its transparent front-view garment PNG cutout in `public/images/cutouts/<your-slug>.png`.
3. Add or update the entry in `CATALOG_PRODUCTS` (`id`, `name`, `slug`, `collections`, `collectionSlugs`, `price`, `originalPrice`, `sizes`, `colours`, `summary`, `details`, `images`, `cutoutImage`, `hasRealBackView`, `backImage`).

The 3D rack, `Shop All` 2D grid, search, collection pages, `/products/[slug]` routes, and `sitemap.xml` pick up changes automatically.

At runtime, `/api/products` (`src/app/api/products/route.ts`) also syncs live stock and prices from `https://seriesclothing.com/wp-json/wc/store/v1/products`.

---

## Connecting Live Payments & WooCommerce

Edit `.env.local` (never commit `.env.local` or expose secret keys in `NEXT_PUBLIC_*` variables):

1. **WooCommerce REST API (Server-side orders, coupons, customer accounts):**
   - In WordPress Admin → **WooCommerce → Settings → Advanced → REST API**, create a Read/Write key.
   - Set `WC_CONSUMER_KEY` and `WC_CONSUMER_SECRET` in `.env.local`.
2. **Razorpay Gateway:**
   - Start with Test keys (`rzp_test_...`) in `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
   - `/api/checkout` creates Razorpay orders server-side from server-computed totals, and `/api/checkout/verify` verifies the HMAC-SHA256 signature on the server before marking the WooCommerce order paid.
   - Switch to Live keys (`rzp_live_...`) only after completing successful, failed, and cancelled test orders.
3. **WhatsApp, Support Info & Analytics:**
   - Set `NEXT_PUBLIC_WHATSAPP_NUMBER` (with country code, e.g. `919876543210`), `NEXT_PUBLIC_SUPPORT_EMAIL`, and `NEXT_PUBLIC_SUPPORT_PHONE`.
   - Add `NEXT_PUBLIC_GA_MEASUREMENT_ID` or `NEXT_PUBLIC_META_PIXEL_ID` if you want analytics active.
4. **Approved Policy Copy & Size Guide:**
   - Update `/returns`, `/shipping`, `/privacy`, `/faqs` in `src/app/` and the Size Guide modal in `src/components/store/ProductDetailPanel.tsx` once you supply your final approved policy text and garment measurements.

---

## Safe Deployment & Rollback

1. Before pointing `seriesclothing.com` DNS/routing to this Next.js deployment, take a full WordPress + WooCommerce database and `wp-content` backup on your host.
2. Deploy this app to Vercel or your Node host on a staging subdomain (e.g. `shop-3d.seriesclothing.com`) and verify live WooCommerce order creation + Razorpay test transactions.
3. Legacy WordPress URLs (`/product/:slug`, `/product-shop`, `/series-essentials`, `/meme-series`, `/quotes-series`, `/women`, `/hoodies`) automatically redirect in `next.config.ts`.
4. To roll back if needed, keep your WordPress server running untouched and revert the domain DNS / reverse-proxy target back to your WordPress origin.
