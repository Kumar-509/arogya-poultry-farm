# QA report

## Scope

Local development server at http://localhost:3000. Read-only route checks, invalid API requests, browser navigation, cart and FAQ interactions, and ESLint. No real payments, orders, account creation, or administrative changes were performed.

## Results

- 15 public page and metadata routes returned HTTP 200, including shop, checkout, profile, admin, delivery, policies, sitemap and manifest.
- Unknown route returned 404.
- Unauthenticated admin data, admin action, delivery orders and delivery update returned 401.
- Invalid admin and agent PIN requests returned 401.
- Invalid tracking code and empty COD order returned 400.
- Database health endpoint returned 200.
- Browser menu, shop navigation, add-to-cart, cart totals, removal, empty cart and FAQ expansion passed. Test cart was cleared.
- ESLint passed with 0 errors and 19 image optimization warnings.

## Issues

### High — Payment verification does not bind the order to the paid amount

In src/app/api/verify-payment/route.js, the signature is verified, then order items are read from the request. The handler does not visibly compare the paid amount and original order contents or enforce idempotency. Review database constraints as well. Test with a sandbox payment and a changed cart or repeated verification.

### High — Inventory updates are not atomic

Payment verification reads stock and writes updated quantities separately. Concurrent orders can overwrite stock changes. Test concurrent orders against an isolated database and use transactional stock reservation or atomic updates.

### High — Tracking exposes delivery OTP by order code

GET /api/track-order accepts an order code and includes the delivery OTP in the response. A person who obtains or guesses a code may retrieve the OTP. Require customer verification before revealing sensitive tracking details.

### Medium — Shipping information needs reconciliation

FAQs describe free delivery within 10 km and variable vendor shipping. Current checkout and order APIs use a fixed list of free pincodes and a configured shipping fee. Align the displayed promise and actual calculation.

### Medium — Online payment configuration unavailable in this test environment

POST /api/create-order and /api/verify-payment returned 503 on empty test requests. The handlers check gateway configuration first. Confirm Razorpay sandbox configuration before testing end-to-end payments.

### Low — Browser and image warnings

Next.js reported missing data-scroll-behavior on the html element. ESLint reported 19 no-img-element warnings. Review image sizing and optimization settings.

## Coverage gaps

Authenticated admin and rider workflows, live payment capture and callbacks, actual shipment, email delivery, account signup, concurrent stock behavior, and multiple viewport screenshots require an isolated test environment and test accounts. Production build was not rerun during this QA pass.
