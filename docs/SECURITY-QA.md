# Security QA

## Scope

Local server authentication and authorization checks, source review, and read-only Supabase anonymous access checks. No data was modified. No brute-force attempts were performed.

## Critical findings

### Anonymous database access

Using the configured public anonymous key, read-only requests to Supabase returned HTTP 200 and at least one row for both orders and user_addresses when selecting id. This confirms anonymous row visibility. A follow-up check of sensitive columns was not approved and was not performed. Review RLS and grants immediately. Restrict each customer to their own records and keep privileged access server-side. Verify with a separate test customer and anonymous client.

### Payment binding and replay

The verification handler validates a signature but does not visibly bind the submitted cart and total to the original paid order or enforce idempotency. Confirm database constraints and use a server-stored order snapshot, gateway amount verification, and unique payment identifiers.

### Tracking OTP disclosure

The public tracking endpoint includes the delivery OTP based only on an order code. Require a verified customer session or equivalent proof before returning the OTP. Apply rate limits.

## High findings

- Inventory uses separate reads and writes, allowing lost updates under concurrency. Use database transactions or atomic reservation.
- Admin and agent authentication use shared PINs. No application-level rate limiter was found in the reviewed source. Session signing can fall back to a PIN. Use dedicated high-entropy secrets and enforce throttling.
- Delivery agents can read the full delivery queue. Confirm whether agents should be restricted to assigned orders, and enforce assignment checks for reads and updates.
- The customer profile queries orders by user ID or email. Ensure RLS verifies ownership and verified email, and test cross-account isolation.

## Passed

- Admin and agent login returned 200 with configured credentials.
- Each role was rejected with 401 when accessing the other role's protected data.
- Forged session cookies were rejected with 401 on admin and delivery endpoints.
- Session cookies were HttpOnly and SameSite=Lax. Secure was absent on local HTTP; verify Secure on production HTTPS.
- Security headers included nosniff, frame restrictions, referrer and permissions policies.

## Additional hardening

- Content-Security-Policy and HSTS were absent on local HTTP. Configure and verify appropriate production headers.
- Review whether site_content is public and contains any private settings. Anonymous key-only follow-up was not performed.
- Avoid falling back from the service role key to the anonymous key for privileged server operations.

## Limitations

Sensitive-column confirmation was not approved. Database policy definitions, production HTTPS headers, authenticated customer isolation, gateway callbacks and concurrent writes remain unverified. No production records or payments were changed.
