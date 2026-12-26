# PaintX — Finishing Touch: commercial UX work order

## Baseline and scope
Work exclusively on the existing `finishing-touch` branch of thanks-cohn/paintx, cloned from the entire qualified `paintx-release` commit `0eef6207bfa3c9b4e924f4f857a97c83dbb28600`. Preserve paintx-release and paintx-premium. Qualification evidence: https://github.com/thanks-cohn/keep-it-simple/blob/cd9bbaa/READINESS.md. The current candidate passed private sandbox purchase, settlement, offline activation, recovery and email tests. Do not rewrite the licensing architecture.

## Primary owner requirement: one click directly to Stripe
Replace the unattractive developer-style licensing dialog with a polished, prominent, accessible **Unlock Unlimited — $5.99** button integrated into the existing editor toolbar. Match PaintX's charcoal and mint visual identity. A single click must immediately initiate the existing secure checkout-session service and open the hosted Stripe Checkout for PaintX Unlimited (USD $5.99 one-time). No intermediate modal, product selection, recovery form, confirmation click or diagnostic panel before Checkout. A brief nonblocking loading state is acceptable. Inspect the actual working ReDown submission client at https://github.com/thanks-cohn/redown-chrome-extension-store-submission (reference commit 68b741772caf3305442333be495d3bbd1165fb05) and replicate its proven direct purchase UX where applicable. Do not use an unassociated static payment link, bypass installation binding, change price, or reuse ReDown credentials or product identity.

## Customer-facing polish
- Separate Restore purchase and activated Manage license actions from the primary upgrade button. Provide a clean recovery dialog, masked recovery entry and explicit copy/reveal controls where appropriate.
- Hide raw installation IDs, recovery secrets and diagnostics from the default purchase experience; retain necessary support controls in an advanced area.
- Show clear Free/Unlimited states, accessible focus/keyboard behavior, coherent spacing, typography, contrast and responsive layout.
- Handle loading, cancellation, network failure, checkout resume and concurrent clicks gracefully; refresh entitlement after verified settlement. Never unlock based solely on a success redirect.
- Locked premium tools may offer a tasteful upgrade action using the same direct checkout path. Preserve free editing, opening and exporting premium-created documents.

## Preserve qualified infrastructure
Keep signed offline leases, fail-closed entitlement registry, installation limits, secure session creation/resume, webhook signature and settlement checks, scoped PostgreSQL/TLS, recovery, Resend worker and existing public-admission controls. Preserve all source, tests, documentation, and future-features/BROWSER-SERVICES-ADDENDUM.md; future browser services are not authorized by this work order. Do not change editing algorithms or redesign unrelated editor UI. Do not expose secrets, alter live or ReDown resources, or commit signing private keys. The sandbox root owner-controlled backup remains a separate custody action.

## Acceptance and delivery
- Demonstrate installed Chrome Free mode and a single click on the polished button opening the correct hosted Stripe sandbox Checkout directly, without the old dialog.
- Repeat private sandbox payment, verified settlement, automatic activation, offline restart, second-profile recovery and email checks. Test cancellation, closed admission, failure, concurrent clicks and resume. Reclose private admission after authorized testing; never enable real payments or public admission.
- Run existing lint, entitlement, licensing, webhook and packaging tests. Capture sanitized screenshots of the toolbar, recovery and activated states. Record any untested Windows, refund/dispute or expiry cases; do not claim they passed.
- Build reproducible installable candidate ZIP, record checksum and test evidence, commit and push to finishing-touch only. Do not merge or publish to Chrome Web Store. Report blockers and any owner-only actions.
