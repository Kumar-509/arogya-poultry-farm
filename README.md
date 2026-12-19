# Arogya Poultry Farm — E-Commerce Storefront

Fresh, herbal-fed desi (natukodi) eggs storefront built with **Next.js 16 (App Router)**, **React 19**, **Supabase**, **Razorpay**, and **Resend**.

## Key Features
- **Heritage Storefront (`/`):** Editorial hero with farm video/poster, 4-tray pack showcase, fixed **Interactive Herbal Feed Wheel** (7 natural ingredients), nutrition benefits, interactive Desi vs. Regular egg comparison, Farm-to-Table transparency section, Top-Rated Google Reviews showcase (`4.9 ★`), Instagram section, and Journal preview.
- **Shop & Cart Drawer (`/shop`):** Live Supabase pack catalog, stock badges, per-egg pricing breakdown, 5-pack online order cap with bulk-order WhatsApp modal, slide-over cart drawer, and persistent cart.
- **Checkout & Payment (`/checkout`, `/payment`):** Pincode-based free local delivery (`509001` / `509002`) vs. Pan-India shipping, delivery slot deduplication, UPI/Card/NetBanking (Razorpay) and Pay on Delivery (COD) with server-side price verification & stock deduction.
- **Customer Profile & Live Tracking (`/profile`):** Account login/signup, **Live Delivery Map** (custom route map + OpenStreetMap view + Google Maps directions), 4-digit **Doorstep Delivery OTP**, loyalty & protein stats, weekly egg subscription planner, saved addresses, and guest tracking (`/profile?track=APF-XXXXXX`).
- **Delivery Agent Portal (`/delivery`):** Dedicated PIN-protected rider window with live GPS sharing (`navigator.geolocation`), route progress slider, native Maps navigation, COD reminders, and strict **customer OTP verification** required to mark orders `Delivered`.
- **Admin Console (`/admin`):** Server-verified HttpOnly session console with KPI dashboard, Order Inspector modal (map, rider assignment, dispatch, WhatsApp map+OTP sharing, print slip), Pack/Stock editor, Delivery Slots manager, Blog/Page publisher (with duplicate-title protection), Feature Locks switchboard, and JSON backup export.
- **SEO Blog & FAQs (`/blogs`, `/blogs/[slug]`):** Featured SEO guide (*Desi Eggs in Mahabubnagar: Real Benefits vs. Myths*), `BlogPosting` & `FAQPage` JSON-LD structured data, sitemap, robots.txt, and interactive FAQ accordion.
- **Cross-Device Ready:** Responsive across Android, iOS, macOS, and Windows with `viewport-fit=cover`, safe-area insets, `100dvh`, `16px` zoom-proof inputs, `>= 44×44px` touch targets, WCAG 4.5:1+ button contrast, and PWA manifest (`/manifest.webmanifest`).

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in your Supabase, PINs, Razorpay, and Resend keys in .env.local
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run lint
npm run build
npm run start
```

## Environment Variables
See [`.env.example`](./.env.example) for all required variables. Never commit `.env.local` to GitHub.

## Portals
- Storefront: `/`
- Shop: `/shop`
- Journal & FAQs: `/blogs`
- Customer Profile & Live Tracker: `/profile`
- Delivery Agent Portal: `/delivery` (PIN set via `DELIVERY_AGENT_PIN`)
- Admin Console: `/admin` (PIN set via `ADMIN_PIN`)
- Health Check: `/api/keep-alive`

## Deployment (Vercel)
Import this GitHub repository in Vercel, add the environment variables from `.env.example`, and deploy.
