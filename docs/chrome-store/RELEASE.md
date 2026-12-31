> Historical record only. For the current submission use [SUBMISSION.md](SUBMISSION.md).

# DearPaint 0.3.0 · commercial release record

## Scope and artifacts

The release branch starts at 00f8f8e164073146439ec7e885d79ce67d18f39c. The 123-file production package from eee5263a81fb29f1072820cf3b0bb624ff810415 is unchanged. No extension code, packaged settings, dependencies, artwork or signing keys changed. Reuse the verified DearPaint-production.zip, SHA-256 `038e3f06158940957db093e163709a8afbbad33c12a21c354f7f85a1f473e908`. It is preserved privately in the workspace. Archive CRC, SHA-256 and production MV3 audit passed. Upload this ZIP alone in the dashboard. The separate store materials ZIP contains files for the listing, never code or credentials.

- [Listing and exact image inventory](LISTING.md)
- [Privacy declarations and permission rationale](PRIVACY.md)
- [Reviewer instructions and access handling](REVIEWER.md)
- [Website source approved for Cloudflare deployment](https://github.com/thanks-cohn/dearpaint-website/commit/52f8f7f9bf260384080acd44e7846d60c35e9867)

The website uses the existing dearpaint-site Worker and custom domain. Changes on main update seller, payment, support, price and refund language. Local verification passed 11 route tests plus Chromium tests of all four pages at 320, 390, 768 and 1280 px. All four HTTPS responses matched the release Worker byte for byte before public admission. Live Chromium checks at 320, 390, 768 and 1280 px verified all four pages, images, footer links and navigation with no overflow or external requests.

## Backend and controlled purchase

Production only. The existing live product and one-time USD 299 price were reused. No subscription, price change, global Stripe setting change or new payment link. Tinker and Company is the merchant of record and is responsible for taxes. Automatic tax and adaptive pricing stay disabled for this fixed-price checkout. A different tax model would require a separate review of totals and settlement validation.

- The old adapter hardcoded live admission off. Production now reads PAINTX_V2_LIVE_CHECKOUT. Missing or unknown values close purchases. The value private permits only unexpired admission records. The value public allows fresh installations with the existing request signature, nonce and rate checks. The sandbox switch is independent.
- Stripe initially rejected the card-only request because Managed Payments was the account default. Admission was closed, the temporary exception revoked and the product deactivated during diagnosis. No charge or Checkout session resulted. Standard Checkout is now explicitly selected on DearPaint+ live sessions only. The changed form required a distinct stable idempotency prefix. The existing pending owner order was retried only after verifying no session existed. Sandbox form and retry keys are unchanged.
- Supabase paintx-licensing v11 was deployed with the live-only change. Production signing sequence 1, scoped database, admission budgets, webhook, existing API credentials, worker, issuer, release trust and recovery configuration retained. The live endpoint accepted authenticated health checks. An independent client verified a signed enrollment. Stripe listed one enabled production webhook for 13 event types. Both cron jobs reported success and the Resend sender domain was verified.
- A single temporary installation was admitted. Its purchase control opened Stripe-hosted live DearPaint+ Checkout for $2.99 USD. Both session return fields equal https://dearpaint.online/. The cancellation control returned to that HTTPS homepage. The allowance was revoked after session creation. No payment URL, email, installation ID or recovery code belongs in the repository.
- Lint and licensing, webhook, mail and entitlement tests passed. Coverage includes standard live and unchanged sandbox forms, private and public quotes, rate limits, signed mode rejection, replay, duplicate settlement, 106 feature decisions and mail retry. A pre-existing lint error in the notification browser test was corrected by explicitly qualifying the browser global. The sandbox archive checksum is unchanged.

## Verification and rollback

Verify one paid Stripe session and matching signed completed event, correct live account, currency, quantity and amount, eligible database order, stable license, automatic activation, offline use, email delivery and restoration on a second profile. An HTTPS redirect alone never establishes a purchase. Do not expose the owner's recovery code in reviewer materials. Use a reviewer-dedicated payment-backed license through the private dashboard channel.

## Public activation · 2026-12-29 UTC

Following explicit owner authorization and verification of deployed disclosures, the production-only PAINTX_V2_LIVE_CHECKOUT setting changed from private to public. The existing active product, price, issuer, signing trust, database, webhook, recovery worker and sandbox settings were unchanged. No extension rebuild was required.

- Authenticated production health confirmed live mode, publicAdmission true, active product, budget readiness, signing sequence 1 and sandbox developer admission false. The privatePurchases health field reports that the purchase handler is enabled. It does not impose an allowlist when publicAdmission is true.
- The production ZIP was extracted into a new directory and loaded in a clean Chromium profile. No unexpired admission records were present. The new order had no matching installation exception. The ordinary DearPaint+ $2.99 button received successful quote and purchase responses and opened checkout.stripe.com. The hosted page displayed DearPaint+ and $2.99. Stripe independently confirmed a live one-time payment session, one unit of the pinned product and price, USD 299 cents and both returns set to https://dearpaint.online/.
- Cancellation returned to the official homepage. Only this fresh-profile unpaid session was explicitly expired. The hosted webhook recorded a completed expired event and reconciled the order to expired. No license, slot or mail was issued. The separate owner session was unaffected.
- Production ZIP checksum, CRC, 123 package files, all 11 website tests, checkout, licensing, webhook and mail fixtures and 106 entitlement decisions passed. Both production scheduled jobs succeeded and Resend reported the sender domain verified.

## Live purchase verification · 2026-12-30 UTC

- Stripe confirmed the completed, paid $2.99 USD one-time checkout. Both return URLs matched https://dearpaint.online/. The purchaser’s browser after payment was outside the test profile, so the success redirect was verified by configuration only.
- The signed webhook processed one eligible event. The order was paid and licensed. The purchasing cloud profile activated automatically when reopened. Lasso worked after an offline reload.
- The recovery worker sent the message on its first attempt. Resend reported delivery and the purchaser confirmed receipt.
- Restore purchase succeeded in a second cloud profile using the code from Manage license. Lasso worked there after an offline reload. The two test profiles used two of three activation slots.
- Public checkout remains enabled. No packaged files changed during verification.

## Emergency closure

On a critical failure set PAINTX_V2_LIVE_CHECKOUT to closed, revoke test admission, disable the product, expire any affected open unpaid test sessions and verify rejection. Keep webhooks, recovery and mail running. Preserve completed orders and user data. Do not disable valid licenses, refund, change keys or repoint clients to sandbox. Never upload private handoff material to the store.
