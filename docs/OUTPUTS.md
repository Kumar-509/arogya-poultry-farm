# Arogya Poultry Farm — Visual Showcase & Verified Outputs

This document showcases all **poultry farm photography**, **product tray imagery**, **natural herbal feed assets**, and **verified build / QA / accessibility outputs** included in this repository.

> All images below live inside [`public/images/`](../public/images/) and render directly on GitHub.

---

## 1. Farm Photography & Brand Identity

| Brand Logo | Free-Range Farm Hero |
| :---: | :---: |
| <img src="../public/images/logo.jpg" width="220" alt="Arogya Poultry Farm Logo" /> | <img src="../public/images/farm-hero.jpg" width="460" alt="Free-range brown desi hens at Arogya Poultry Farm, Mahbubnagar" /> |
| **Fresh Basket & Healthy Hens** | **Signature Golden-Orange Yolk** |
| <img src="../public/images/healthy-hens.jpg" width="460" alt="Freshly collected desi eggs basket beside healthy hens" /> | <img src="../public/images/orange-yolk-egg.jpg" width="460" alt="Cracked desi egg showing rich golden-orange yolk" /> |

**Farm Tour Video:** [`public/images/video_1.mp4`](../public/images/video_1.mp4) (served with `video/mp4` + `Accept-Ranges: bytes` for iOS Safari & Android inline playback).

**Original Farm Flyer:** [`public/images/Arogya Farms.jpeg`](../public/images/Arogya%20Farms.jpeg)

---

## 2. Fresh Desi Egg Trays (Product Gallery)

Optimized `.jpg` versions cut total tray image weight from **~27.1 MB → ~675 KB (97.5% reduction)**.

| Pack of 6 Desi Eggs (161 KB) | Pack of 12 Desi Eggs (160 KB) |
| :---: | :---: |
| <img src="../public/images/pack-6.jpg" width="380" alt="Pack of 6 Fresh Desi Eggs" /> | <img src="../public/images/pack-12.jpg" width="380" alt="Pack of 12 Fresh Desi Eggs" /> |
| **Pack of 24 Desi Eggs (174 KB)** | **Pack of 30 Desi Eggs (180 KB)** |
| <img src="../public/images/pack-24.jpg" width="380" alt="Pack of 24 Fresh Desi Eggs" /> | <img src="../public/images/pack-30.jpg" width="380" alt="Pack of 30 Fresh Desi Eggs" /> |

---

## 3. 7-Ingredient Natural Herbal Feed Gallery

Used in the **Interactive Herbal Feed Wheel** (`src/components/InteractiveFeedWheel.js`) on the homepage and About page.

| Center Hens | Yellow Maize | Bajra (Pearl Millet) | Roasted Soybean Cake |
| :---: | :---: | :---: | :---: |
| <img src="../public/images/feed/hens-center.jpg" width="180" alt="Free-range hens eating natural grain feed" /> | <img src="../public/images/feed/maize.jpeg" width="180" alt="Yellow Maize" /> | <img src="../public/images/feed/bajra.jpeg" width="180" alt="Bajra Pearl Millet" /> | <img src="../public/images/feed/soyabean.jpeg" width="180" alt="Roasted Soybean Cake" /> |
| **Moringa (Munaga) Leaves** | **Fresh Greens** | **Neem Leaf Powder** | **Rock Salt & Baked Shells** |
| <img src="../public/images/feed/moringa.jpeg" width="180" alt="Moringa Leaves" /> | <img src="../public/images/feed/greens.jpg" width="180" alt="Fresh Greens" /> | <img src="../public/images/feed/neem.jpg" width="180" alt="Neem Leaf Powder" /> | <img src="../public/images/feed/rock-salt.jpg" width="180" alt="Rock Salt and Shells" /> |

---

## 4. Verified Production Build Output (`next build`)

```text
▲ Next.js 16.4.6 (Turbopack)
✓ Compiled successfully in 2.5s
✓ Generating static pages using 7 workers (28/28) in 1459ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /about
├ ○ /admin
├ ƒ /api/admin-auth
├ ƒ /api/admin/action
├ ƒ /api/admin/data
├ ƒ /api/agent-auth
├ ƒ /api/create-order
├ ƒ /api/delivery/orders
├ ƒ /api/delivery/update
├ ƒ /api/keep-alive
├ ƒ /api/place-cod-order
├ ƒ /api/track-order
├ ƒ /api/verify-payment
├ ○ /blogs
├ ƒ /blogs/[slug]
├ ○ /checkout
├ ○ /contact
├ ○ /delivery
├ ○ /icon.png
├ ○ /manifest.webmanifest
├ ƒ /pages/[slug]
├ ○ /payment
├ ○ /profile
├ ○ /robots.txt
├ ○ /shop
└ ○ /sitemap.xml
```

**ESLint Output (`npm run lint`):** `0 errors` (20 expected `@next/next/no-img-element` warnings since `images.unoptimized: true`).

---

## 5. Verified Live QA & Functional Test Outputs

### Routes & SEO (`17 / 17` Passed)
- `/`, `/shop`, `/about`, `/blogs`, `/blogs/desi-eggs-in-mahabubnagar-real-benefits-vs-myths`, `/blogs/desi-eggs-vs-white-eggs`, `/contact`, `/checkout`, `/payment`, `/profile`, `/delivery`, `/admin`, `/pages/privacy-policy`, `/pages/terms`, `/pages/shipping-policy`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` → **all `200 OK`**
- Unknown route (`/nonexistent-404-qa-test`) → **`404`** (custom `not-found.js`)

### Live Connectivity & Auth / Validation Checks
```text
GET  /api/keep-alive                                 -> 200 {"ok":true,"status":"healthy"}
GET  /api/admin-auth (logged out)                    -> 200 {"authenticated":false}
GET  /api/admin/data (unauthenticated)               -> 401 Unauthorized
POST /api/admin/action (unauthenticated)             -> 401 Unauthorized
POST /api/admin-auth (wrong PIN)                     -> 401 Unauthorized
POST /api/admin-auth (valid ADMIN_PIN)               -> 200 {"success":true}
POST /api/admin/action (duplicate blog title)        -> 409 Conflict (blocked)
GET  /api/delivery/orders (unauthenticated)          -> 401 Unauthorized
POST /api/agent-auth (wrong PIN)                     -> 401 Unauthorized
POST /api/agent-auth (valid DELIVERY_AGENT_PIN)      -> 200 {"success":true}
GET  /api/delivery/orders (agent session)            -> OTP withheld (delivery_otp = False)
POST /api/delivery/update (Delivered, wrong OTP)     -> 400 Invalid OTP (blocked)
POST /api/delivery/update (update_location 78%)      -> 200 {"success":true,"progress":78}
POST /api/delivery/update (Delivered, matching OTP)  -> 200 {"success":true,"otp_verified":true}
GET  /api/track-order?code=APF-111111 (unknown)      -> 404 Not Found
GET  /api/track-order?code=APF-930056 (real order)   -> 200 Hyderabad (500082) coords + OTP
POST /api/place-cod-order (invalid email / >5 packs) -> 400 Bad Request
POST /api/create-order (placeholder keys)            -> 503 Unavailable (safe test fallback)
POST /api/verify-payment (placeholder keys)          -> 503 Unavailable
```

### Security & Cross-Device Headers
```text
X-Content-Type-Options : nosniff
X-Frame-Options        : SAMEORIGIN
Referrer-Policy        : strict-origin-when-cross-origin
Permissions-Policy     : camera=(), microphone=(), geolocation=(self)
```

### Cross-Device Head & Manifest Checks
```text
viewport-fit=cover     : True
theme-color            : True
apple-web-app meta     : True
format-detection       : True
manifest.webmanifest   : 200 OK
```

---

## 6. Button Contrast Audit (WCAG 2.1 AA >= 4.5:1)

| Button / Control | Foreground | Background | Ratio | Status |
| :--- | :---: | :---: | :---: | :---: |
| `.btn-primary` | `#FFFFFF` | `#2F6F44` | **6.04:1** | PASS |
| `.btn-primary:hover` | `#FFFFFF` | `#255A36` | **8.09:1** | PASS (AAA) |
| `.btn-forest` | `#FFFFFF` | `#18392B` | **12.66:1** | PASS (AAA) |
| `.btn-yolk` | `#10281E` | `#F4B43A` | **8.51:1** | PASS (AAA) |
| `.btn-yolk:hover` | `#10281E` | `#E6A020` | **7.00:1** | PASS (AAA) |
| `.btn-outline` | `#18392B` | `#FFFFFF` | **12.66:1** | PASS (AAA) |
| `.btn-outline-light` | `#FFFFFF` | `#345145` (blended) | **8.72:1** | PASS (AAA) |
| `.cart-badge` | `#10281E` | `#F4B43A` | **8.51:1** | PASS (AAA) |
| `.toast-error` | `#FFFFFF` | `#B42318` | **6.57:1** | PASS |
| `.faq-chevron` | `#1B5E34` | `#E6EFE6` | **6.62:1** | PASS |

All interactive buttons and mobile tap controls enforce **`>= 44×44px`** touch targets with comfortable spacing.

---

> *Note on Live UI Screenshots:* Automated browser screenshots were skipped because Chrome remote debugging (`DevToolsActivePort`) was unavailable in the local environment. To add live UI screenshots later, drop them into `docs/screenshots/` and embed them here.
