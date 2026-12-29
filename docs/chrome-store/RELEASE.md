# DearPaint 0.3.0 · commercial release record

## Scope and artifacts

The release branch starts at 00f8f8e164073146439ec7e885d79ce67d18f39c. The 123-file production package from eee5263a81fb29f1072820cf3b0bb624ff810415 is unchanged. No extension code, packaged settings, dependencies, artwork or signing keys changed. Reuse the verified DearPaint-production.zip, SHA-256 `038e3f06158940957db093e163709a8afbbad33c12a21c354f7f85a1f473e908`. It is preserved privately in the workspace. Archive CRC, SHA-256 and production MV3 audit passed. Upload this ZIP alone in the dashboard. The separate store materials ZIP contains files for the listing, never code or credentials.

- [Listing and exact image inventory](LISTING.md)
- [Privacy declarations and permission rationale](PRIVACY.md)
- [Reviewer instructions and access handling](REVIEWER.md)
- [Website source approved for Cloudflare deployment](https://github.com/thanks-cohn/dearpaint-website/commit/52f8f7f9bf260384080acd44e7846d60c35e9867)

The website uses the existing dearpaint-site Worker and custom domain. Changes on main update seller, payment, support, price and refund language. Local verification passed 11 route tests plus Chromium tests of all four pages at 320, 390, 768 and 1280 px. The publisher is deploying via a separate Cloudflare session. Verify the served pages before public admission.

## Backend and controlled purchase

Production only. The existing live product and one-time USD 299 price were reused. No subscription, price change, global Stripe setting change or new payment link. Tinker and Company is the merchant of record and is responsible for taxes. Automatic tax and adaptive pricing stay disabled for this fixed-price checkout. A different tax model would require a separate review of totals and settlement validation.

- The old adapter hardcoded live admission off. Production now reads PAINTX_V2_LIVE_CHECKOUT. Missing or unknown values close purchases. The value private permits only unexpired admission records. The value public allows fresh installations with the existing request signature, nonce and rate checks. The sandbox switch is independent.
- Stripe initially rejected the card-only request because Managed Payments was the account default. Admission was closed, the temporary exception revoked and the product deactivated during diagnosis. No charge or Checkout session resulted. Standard Checkout is now explicitly selected on DearPaint+ live sessions only. The changed form required a distinct stable idempotency prefix. The existing pending owner order was retried only after verifying no session existed. Sandbox form and retry keys are unchanged.
- Supabase paintx-licensing v11 was deployed with the live-only change. Production signing sequence 1, scoped database, admission budgets, webhook, existing API credentials, worker, issuer, release trust and recovery configuration retained. The live endpoint accepted authenticated health checks. An independent client verified a signed enrollment. Stripe listed one enabled production webhook for 13 event types. Both cron jobs reported success and the Resend sender domain was verified.
- A single temporary installation was admitted. Its purchase control opened Stripe-hosted live DearPaint+ Checkout for $2.99 USD. Both session return fields equal https://dearpaint.online/. The cancellation control returned to that HTTPS homepage. The allowance was revoked after session creation. The same session remains usable until it is paid or expires. No payment URL, email, installation ID or recovery code belongs in the repository.
- Lint and licensing, webhook, mail and entitlement tests passed. Coverage includes standard live and unchanged sandbox forms, private and public quotes, rate limits, signed mode rejection, replay, duplicate settlement, 106 feature decisions and mail retry. A pre-existing lint error in the notification browser test was corrected by explicitly qualifying the browser global. The sandbox archive checksum is unchanged.

## Verification and rollback

Verify one paid Stripe session and matching signed completed event, correct live account, currency, quantity and amount, eligible database order, stable license, automatic activation, offline use, email delivery and restoration on a second profile. An HTTPS redirect alone never establishes a purchase. Do not expose the owner's recovery code in reviewer materials. Use a reviewer-dedicated payment-backed license through the private dashboard channel.

Public admission requires the paid checks and the deployed website disclosures. Verify an unlisted fresh profile obtains the correct signed quote and opens live Checkout without an installation exception. Leave it unpaid and expire that unused session after verification.

On a critical failure set PAINTX_V2_LIVE_CHECKOUT to closed, revoke test admission, disable the product, expire any affected open unpaid test sessions and verify rejection. Keep webhooks, recovery and mail running. Preserve completed orders and user data. Do not disable valid licenses, refund, change keys or repoint clients to sandbox. Never upload private handoff material to the store.
