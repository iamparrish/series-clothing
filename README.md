# SERIES Clothing — 3D Virtual Rack E-Commerce Storefront

Interactive 3D streetwear studio built with **Next.js (TypeScript)**, **React Three Fiber**, **Three.js**, **GSAP**, and **Zustand**, synced with the **seriesclothing.com** catalogue (36 curated garments across tees, hoodies, and cropped silhouettes) and local downloaded assets.

---

## Deploying to GitHub Pages (`index.html`)

The repository is pre-exported for **GitHub Pages** with `index.html`, `.nojekyll`, `_next/`, and all 59 static routes right at the repository root (`https://iamparrish.github.io/series-clothing/`).

- **Option A — Deploy from branch (ready right away):**
  1. Open GitHub Repo **Settings → Pages**.
  2. Set **Source** to **Deploy from a branch**, **Branch** to **`main`**, and folder to **`/ (root)`**.
  3. Save — GitHub Pages serves `index.html` directly at `https://iamparrish.github.io/series-clothing/`.
- **Option B — GitHub Actions workflow:**
  - Included at [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Set **Source** to **GitHub Actions** to auto-build and deploy `out/` on every push to `main`.
- **Rebuilding static GitHub Pages files after edits:**
  ```bash
  npm run export:gh-pages
  ```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local`** from `.env.example` (optional; without keys, the store runs in Test Mode with persistent cart and `WELCOME10`):
   ```bash
   copy .env.example .env.local
   ```
3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. **Static build & preview:**
   ```bash
   npm run build
   npm start
   ```

---

## Editing or Adding Products (Without Touching 3D Code)

All 36 garments live in **`src/data/catalog.ts`** (`RAW_CATALOG_PRODUCTS` / `CATALOG_PRODUCTS`).

To add or edit a product:
1. Place its original gallery photos in `public/images/products/<your-slug>/`.
2. Place its transparent front-view garment PNG cutout in `public/images/cutouts/<your-slug>.png`.
3. Add or update the entry in `src/data/catalog.ts`, then run `npm run export:gh-pages` to refresh `index.html` and static product pages.

---

## Connecting Live Payments & WooCommerce

Static GitHub Pages has no server runtime, so coupon validation (`WELCOME10`), pincode checks, newsletter signup, and checkout run in client preview/test mode by default.

To enable live WooCommerce orders and Razorpay signature verification:
1. Deploy a Node/Vercel backend using the preserved server handlers in `src/server-api-reference/api/` (move back to `src/app/api/` when hosting on Vercel/Node with server mode enabled).
2. Set `NEXT_PUBLIC_API_BASE_URL` to your deployed API origin (or configure `.env.local` on your Node host with `WC_CONSUMER_KEY`, `WC_CONSUMER_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`).
3. Set `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SUPPORT_PHONE`, and optional `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_META_PIXEL_ID`.
4. Update approved policy copy for `/returns`, `/shipping`, `/privacy`, and `/faqs` under `src/app/`.
