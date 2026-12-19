# Arogya Poultry Farm — Fresh Desi Eggs Storefront

> **Healthy Birds, Healthy Life** — Full-stack farm-to-table e-commerce storefront, live delivery map & OTP verification system, delivery rider portal, and admin management console for **Arogya Poultry Farm** (Marlu, Shah Saheb Gutta, Mahbubnagar, Telangana).

![Next.js](https://img.shields.io/badge/Next.js-16.4-18392B?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.3-2F6F44?style=flat-square&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=flat-square&logo=supabase)
![Razorpay](https://img.shields.io/badge/Razorpay-Payments-0C2451?style=flat-square)
![Resend](https://img.shields.io/badge/Resend-Emails-10281E?style=flat-square)
![Responsive](https://img.shields.io/badge/Devices-Android%20%7C%20iOS%20%7C%20macOS%20%7C%20Windows-F4B43A?style=flat-square)

---

## Table of Contents
- [Overview](#overview)
- [Farm Gallery & Outputs](#farm-gallery--outputs)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Application Routes](#application-routes)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Supabase Tables](#supabase-tables)
- [Local Development](#local-development)
- [Deployment (Vercel)](#deployment-vercel)
- [Security & Accessibility](#security--accessibility)
- [Contact & Farm Details](#contact--farm-details)

---

## Overview

Arogya Poultry Farm is a modern web storefront built for selling farm-fresh, herbal-fed **desi (natukodi) eggs** directly from Mahbubnagar with **free local delivery** (`509001` & `509002`) and **Pan-India shipping**.

It combines an editorial, heritage-inspired storefront with complete operational tooling:
- **Customers** browse trays, learn about herbal feed, place orders (online or COD), track their rider live on a map, and share a **4-digit Delivery OTP** at the doorstep.
- **Delivery Agents** sign in to `/delivery`, navigate with live GPS/OpenStreetMap/Google Maps, update route progress, and confirm deliveries only after verifying the customer's OTP.
- **Admins** manage packs, stock, pricing, delivery slots, rider dispatch, WhatsApp map + OTP updates, blogs/policies, feature toggles, and JSON backups in `/admin`.

---

## Farm Gallery & Outputs

| Farm Hero | Healthy Hens & Fresh Basket | Signature Orange Yolk |
| :---: | :---: | :---: |
| <img src="public/images/farm-hero.jpg" width="280" alt="Free-range brown hens at Arogya Poultry Farm" /> | <img src="public/images/healthy-hens.jpg" width="280" alt="Freshly collected desi eggs basket" /> | <img src="public/images/orange-yolk-egg.jpg" width="280" alt="Deep golden-orange desi egg yolk" /> |

| 6 Desi Eggs | 12 Desi Eggs | 24 Desi Eggs | 30 Desi Eggs |
| :---: | :---: | :---: | :---: |
| <img src="public/images/pack-6.jpg" width="200" alt="Pack of 6 Desi Eggs" /> | <img src="public/images/pack-12.jpg" width="200" alt="Pack of 12 Desi Eggs" /> | <img src="public/images/pack-24.jpg" width="200" alt="Pack of 24 Desi Eggs" /> | <img src="public/images/pack-30.jpg" width="200" alt="Pack of 30 Desi Eggs" /> |

See **[docs/OUTPUTS.md](./docs/OUTPUTS.md)** for the full herbal feed gallery, `next build` route output, live QA test results, security header verification, and WCAG button contrast audit.

---

## Key Features

### Heritage Storefront (`/`)
- **Editorial Hero:** Sunlit farm tour video with poster fallback, play/pause control, trust micro-stats (`48 hrs`, `100% Herbal Feed`, `0% Antibiotics`), and dual CTAs.
- **Freshly Stocked Packs:** Clean 4-tray visual showcase linking directly to the corresponding tray in `/shop`.
- **Interactive Herbal Feed Wheel:** 7 natural feed ingredients (*Yellow Maize, Bajra Millet, Roasted Soybean Cake, Moringa Leaves, Fresh Greens, Neem Leaf Powder, Rock Salt & Shells*) arranged radially with SVG bezier connectors and an accompanying detail panel.
- **Health Benefits & Desi vs. Regular Comparison:** Icon-backed nutritional grid paired with an interactive side-by-side comparison table (`All`, `Nutrition & Feed`, `Freshness & Quality`).
- **Farm-to-Table Transparency Band:** 3-step numbered freshness journey inside a deep forest editorial block.
- **Top-Rated Google Reviews Showcase:** Dark forest `4.9 ★` summary card with rating breakdown bars and featured local family reviews.
- **Interactive Ambient UX:** Sunlit botanical background mesh, scroll progress bar, and smooth scroll-reveal transitions (`prefers-reduced-motion` aware).
- **Journal Preview, Instagram Section & App Banner:** Dynamically synced with Supabase content and admin feature toggles.

### Shop & Slide-Over Cart (`/shop`)
- Live pack catalog synced from Supabase (with fallback preview catalog synced to real farm prices).
- Stock status badges (`Fresh Stock`, `Only X left`, `Sold Out`), per-egg price breakdown, inline `- / +` steppers, and `?packId=` deep-link highlighting.
- **5-Pack Online Limit:** Enforces max 5 packs per online order with an accessible bulk-order popup linking directly to Call and WhatsApp.
- **Persistent Slide-Over Cart Drawer:** Accessible from the header on every page with live allowance meter and checkout actions.

### Checkout & Payments (`/checkout`, `/payment`)
- **Smart Delivery Calculation:** Pincode check automatically applies **FREE local delivery** for `509001` / `509002` and configurable Pan-India shipping for other pincodes.
- **Slot Deduplication:** Prevents duplicate delivery slot options in the checkout dropdown.
- **Multiple Payment Methods:** Razorpay (**UPI/QR**, **Cards**, **Net Banking**) plus **Cash / Pay on Delivery (COD)**.
- **Server-Side Integrity:** Prices, shipping, stock deductions, and order codes (`APF-XXXXXX` via `crypto.randomInt`) are always computed and verified server-side.
- **Order Confirmation:** Copyable order code, **4-digit Delivery OTP**, summary, live tracking link, and WhatsApp support CTA.

### Customer Profile & Live Tracking (`/profile`)
- **Live Delivery Map:** Dual-mode map (**Live Route** SVG with pulsing rider marker + **Street Map** OpenStreetMap embed + **Open in Google Maps** navigation).
- **Doorstep Delivery OTP:** Visible to the customer (both logged-in Active Orders and guest lookup via `/profile?track=APF-XXXXXX`) so it can be safely shared at delivery.
- **Nutrition & Loyalty Rewards:** Tracks total eggs ordered, estimated protein delivered (`6g / egg`), free local deliveries, and tier progress (*Fresh Starter* → *Regular Nest* → *Golden Yolk VIP*).
- **Weekly Egg Plan:** Subscription planner to configure tray size, frequency, and preferred slot with one-tap WhatsApp activation.
- **Saved Addresses & Preferences:** Add/remove addresses directly from Profile, set preferred delivery window, and toggle WhatsApp update preferences.

### Delivery Agent Portal (`/delivery`)
- Protected by server-verified HttpOnly session cookies (`DELIVERY_AGENT_PIN`).
- Active / Completed / All order queue with COD collection alerts, Call Customer, and WhatsApp notification actions.
- **Live GPS Sharing:** Uses `navigator.geolocation.watchPosition()` (permitted via `Permissions-Policy: geolocation=(self)`) plus a manual **Route Progress Slider (0–95%)**.
- **Strict OTP Confirmation:** Customer OTP is **never exposed** to the delivery agent API. Riders must enter the customer's 4-digit OTP to mark an order `Delivered`.

### Admin Console (`/admin`)
- Protected by server-verified HttpOnly session cookies (`ADMIN_PIN`).
- **Executive KPIs:** Total Revenue, Active Orders, Packs Sold, and Low Stock Packs.
- **Order Management:** Search, filter by status (including `Cancelled`), update statuses, and open the **Order Inspector Modal** to preview the route map, assign riders, dispatch orders, view OTP for customer support, share pre-filled WhatsApp tracking + OTP messages, and print packing slips.
- **Catalog, Slots, Content & Switchboard:** Manage pack price/stock/visibility, delivery slots, site text/shipping fees, blogs/legal pages (with duplicate-title protection), farm addresses, feature lock toggles, and **JSON backup export**.

### SEO Blog & FAQs (`/blogs`, `/blogs/[slug]`)
- Featured science-backed SEO guide: **Desi Eggs in Mahabubnagar: Real Benefits vs. Myths (Science Guide)** with dedicated meta title, meta description, target keywords, `BlogPosting` & `FAQPage` JSON-LD schemas, and an interactive **FAQ Accordion**.
- Seamless integration with Supabase `dynamic_pages` posts (with slug and case-insensitive title deduplication).
- Dynamic `sitemap.xml` and `robots.txt` driven by `NEXT_PUBLIC_SITE_URL`.

### Cross-Device Compatibility
- Tailored for **Android, iOS, macOS, and Windows**:
  - `viewport-fit=cover` and `env(safe-area-inset-*)` support for notched/gesture-bar phones.
  - `100dvh` dynamic viewport sizing on drawers, modals, and layout.
  - `16px` minimum input/select font sizes to prevent iOS Safari auto-zoom.
  - `overflow-x: clip` for reliable sticky bars across Safari/Chrome.
  - `>= 44×44px` touch targets, `touch-action: manipulation`, and separated hover vs. active press states.
  - PWA Web App Manifest (`/manifest.webmanifest`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack) |
| **UI Library** | React `19.3.0`, Custom CSS Design System (Fraunces + Plus Jakarta Sans) |
| **Database & Auth** | Supabase (`@supabase/supabase-js`) |
| **Payments** | Razorpay (`razorpay`) |
| **Transactional Email** | Resend (`resend`) |
| **Maps & Geolocation** | Custom Route SVG + OpenStreetMap Embed + Google Maps Directions + Browser Geolocation API |
| **Linting & Tooling** | ESLint 9 (`eslint-config-next`) |

---

## Project Structure

```text
store/
├── public/
│   └── images/
│       ├── feed/                 # 7 herbal feed ingredient photos + center hens photo
│       ├── farm-hero.jpg         # Optimized editorial hero poster
│       ├── healthy-hens.jpg      # Optimized farm story photo
│       ├── orange-yolk-egg.jpg   # Optimized macro yolk photo
│       ├── logo.jpg              # Brand crest logo
│       ├── pack-{6,12,24,30}.jpg # Optimized product tray photos
│       └── video_1.mp4           # Farm tour hero video
├── src/
│   ├── app/
│   │   ├── about/page.js         # Farm story & 7-ingredient ration
│   │   ├── admin/page.js         # Admin management console
│   │   ├── blogs/
│   │   │   ├── page.js           # Journal listing + interactive FAQs
│   │   │   └── [slug]/page.js    # SEO blog post & Supabase article reader
│   │   ├── checkout/page.js      # Address, pincode & delivery slot step
│   │   ├── contact/page.js       # WhatsApp quick order builder & locations
│   │   ├── delivery/page.js      # Delivery agent portal (GPS map + OTP)
│   │   ├── pages/[slug]/page.js  # Dynamic legal/policy pages
│   │   ├── payment/page.js       # Razorpay & COD payment step
│   │   ├── profile/page.js       # Customer hub, live map, OTP, rewards & plan
│   │   ├── shop/page.js          # Egg tray catalog & sticky checkout bar
│   │   ├── api/
│   │   │   ├── admin-auth/       # Admin session login/check/logout
│   │   │   ├── admin/data/       # Protected admin data loader
│   │   │   ├── admin/action/     # Protected admin CRUD & dispatch mutations
│   │   │   ├── agent-auth/       # Delivery agent login/check/logout
│   │   │   ├── delivery/orders/  # Agent order queue (OTP withheld)
│   │   │   ├── delivery/update/  # GPS route updates & OTP-verified delivery
│   │   │   ├── create-order/     # Razorpay order initialization
│   │   │   ├── place-cod-order/  # COD / test order placement + stock deduct
│   │   │   ├── verify-payment/   # HMAC signature verify + stock deduct
│   │   │   ├── track-order/      # Order status, live map & customer OTP lookup
│   │   │   └── keep-alive/       # Supabase health check
│   │   ├── globals.css           # Complete responsive & interactive design system
│   │   ├── layout.js             # Fonts, SEO metadata, viewport, JSON-LD, providers
│   │   ├── manifest.js           # PWA web app manifest
│   │   ├── not-found.js          # Custom 404 page
│   │   ├── page.js               # Homepage
│   │   ├── robots.js             # Dynamic robots.txt
│   │   └── sitemap.js            # Dynamic sitemap.xml
│   ├── components/
│   │   ├── CartDrawer.js         # Slide-over shopping cart drawer
│   │   ├── DeliveryMap.js        # Dual-mode live route & OpenStreetMap component
│   │   ├── FAQAccordion.js       # Accessible FAQ accordion
│   │   ├── Footer.js             # Site footer with dynamic farm addresses
│   │   ├── Icons.js              # Lightweight inline SVG icon library
│   │   ├── InteractiveFeedWheel.js # Radial 7-ingredient interactive feed wheel
│   │   ├── Navbar.js             # Sticky header, announcement bar & mobile drawer
│   │   ├── NutritionCompare.js   # Filterable Desi vs. Regular egg comparison
│   │   ├── Reveal.js             # IntersectionObserver scroll-reveal wrapper
│   │   └── ScrollProgressBar.js  # Top scroll progress indicator
│   ├── context/
│   │   ├── CartContext.js        # Persistent cart state & drawer control
│   │   └── ToastContext.js       # Accessible toast notifications
│   └── lib/
│       ├── adminSession.js       # HMAC-signed admin session cookie helpers
│       ├── agentSession.js       # HMAC-signed delivery agent cookie helpers
│       ├── blogPosts.js          # Featured SEO blog post & FAQ data + JSON-LD
│       ├── constants.js          # Farm details, packs, feed, reviews, coords
│       ├── deliveryTracking.js   # Deterministic HMAC OTP & live tracking store
│       ├── security.js           # Validators, HTML escaping, CSPRNG order codes
│       ├── supabase.js           # Public Supabase browser client
│       └── supabaseAdmin.js      # Server-side Supabase service-role client
├── .env.example                  # Secret-free environment variable template
├── next.config.mjs               # Security & geolocation permission headers
└── package.json
```

---

## Application Routes

| Route | Purpose | Access |
| :--- | :--- | :--- |
| `/` | Heritage storefront & interactive sections | Public |
| `/shop` | Egg tray catalog & cart controls | Public |
| `/checkout` | Address selection, pincode fee check & slot picker | Public |
| `/payment` | Razorpay / COD payment & order confirmation with OTP | Public |
| `/profile` | Live order map, OTP, history, rewards, weekly plan & guest tracker | Public / Auth |
| `/about` | Farm story, standards & 7-ingredient ration | Public |
| `/blogs` | Journal listing, featured SEO guide & FAQ accordion | Public |
| `/blogs/[slug]` | Full blog article reader with SEO metadata & JSON-LD | Public |
| `/contact` | WhatsApp quick order builder & farm locations | Public |
| `/pages/[slug]` | Legal & policy pages (Privacy, Terms, Shipping) | Public |
| `/delivery` | Delivery agent shift window, live GPS map & OTP confirmation | Agent PIN |
| `/admin` | Executive dashboard, order inspector, CRUD & feature switchboard | Admin PIN |

---

## API Endpoints

| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/keep-alive` | `GET` | Public | Minimal Supabase health check |
| `/api/track-order?code=APF-...` | `GET` | Order Code | Returns live tracking coords, status & customer OTP |
| `/api/create-order` | `POST` | Public | Server-validated Razorpay order creation |
| `/api/place-cod-order` | `POST` | Public | Places COD / test order, deducts stock, returns OTP |
| `/api/verify-payment` | `POST` | Signature | Verifies Razorpay HMAC signature, saves order & deducts stock |
| `/api/admin-auth` | `GET`/`POST`/`DELETE` | PIN | Admin session check, login & logout |
| `/api/admin/data` | `GET` | Admin Cookie | Loads packs, slots, content, pages, addresses & orders |
| `/api/admin/action` | `POST` | Admin Cookie | Allowlisted admin mutations & rider dispatch |
| `/api/agent-auth` | `GET`/`POST`/`DELETE` | PIN | Delivery agent session check, login & logout |
| `/api/delivery/orders` | `GET` | Agent Cookie | Returns delivery queue (**OTP withheld**) |
| `/api/delivery/update` | `POST` | Agent/Admin | Updates live GPS/progress & OTP-verified `Delivered` status |

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure your keys. **Never commit `.env.local` to Git.**

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only Supabase service-role key |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical production URL for sitemap, robots & OpenGraph |
| `ADMIN_PIN` | Yes | PIN for `/admin` console (verified server-side) |
| `DELIVERY_AGENT_PIN` | Yes | PIN for `/delivery` rider portal (verified server-side) |
| `ADMIN_SESSION_SECRET` | Optional | Dedicated HMAC secret for admin cookies |
| `DELIVERY_AGENT_SECRET` | Optional | Dedicated HMAC secret for delivery agent cookies |
| `DELIVERY_OTP_SECRET` | Optional | Dedicated HMAC secret for per-order 4-digit OTPs |
| `RAZORPAY_KEY_ID` | For live pay | Server-side Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | For live pay | Server-side Razorpay key secret |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | For live pay | Client-side Razorpay key ID |
| `RESEND_API_KEY` | Optional | Resend API key for order receipt emails |
| `RESEND_FROM_EMAIL` | Optional | Verified sender email address for Resend |

---

## Supabase Tables

The application interacts with the following Supabase tables:
- `egg_packs` — product trays, pricing, stock, images, unlock status, sort order
- `delivery_slots` — available delivery date labels and time windows
- `site_content` — editable copy, shipping fee, FSSAI/GST info, feature toggle flags
- `dynamic_pages` — published blog posts and legal/policy pages
- `farm_addresses` — farm and branch pickup/operation addresses
- `user_addresses` — authenticated customer saved delivery addresses
- `orders` — customer orders, payment metadata, delivery slots, and status
- `feed_ingredients` & `social_videos` — optional dynamic feed/social media content

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/Kumar-509/arogya-poultry-farm.git
cd arogya-poultry-farm

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env.local
# Fill in your keys in .env.local

# 4. Run the development server
npm run dev
```

Open **http://localhost:3000**.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Next.js development server with hot reload |
| `npm run lint` | Runs ESLint checks across the codebase |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the production server locally |

---

## Deployment (Vercel)

1. Push changes to the `main` branch on GitHub.
2. Open [Vercel](https://vercel.com/) → **Add New Project** → import **`Kumar-509/arogya-poultry-farm`**.
3. Add all environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Set `NEXT_PUBLIC_SITE_URL` to your deployed domain (e.g., `https://arogyapoultryfarm.com`).
5. Click **Deploy** — Vercel handles `npm install`, `next build`, and HTTPS automatically.

---

## Security & Accessibility

- **Signed HttpOnly Session Cookies:** Both `/admin` and `/delivery` authenticate via HMAC-SHA256 cookies with `timingSafeEqual` and automatic HTTP/HTTPS `Secure` detection.
- **OTP Separation:** Customers receive their deterministic 4-digit OTP in `/profile` and confirmation screens; delivery agent APIs never expose it.
- **Server-Side Validation:** All prices, shipping fees, pack limits (`<= 5`), stock checks, and Razorpay HMAC signatures are validated on the server.
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`.
- **WCAG AA+ Buttons:** All interactive buttons maintain **>= 4.5:1 contrast** (up to `15.6:1`) and **>= 44×44px** mobile touch targets with strong action-verb labels.
- **Zero-Secret Repo:** `.env.local`, `node_modules/`, `.next/`, and `/data/` are excluded via `.gitignore`.

---

## Contact & Farm Details

- **Farm Name:** Arogya Poultry Farm
- **Address:** P2QC+M7, Marlu, Near SBI Bank, Shah Saheb Gutta, Mahbubnagar, Telangana 509002
- **Phone / WhatsApp:** `7013983301` / `9381420125`
- **Instagram:** [@arogya_poultry_44](https://www.instagram.com/arogya_poultry_44/)
- **HSN / Tax:** `HSN 0407 (0% GST)` — Fresh Desi Eggs
