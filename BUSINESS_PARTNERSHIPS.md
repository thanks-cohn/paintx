# PaintX — Business Partnerships and Commercial Infrastructure

Status: proposal, not implemented. This branch originates from penultimate-test-branch. Preserve the existing editor, skins, sandbox checkout and licensing behavior.

## Objective
Develop a commercial foundation for PaintX / DearPaint+ under Tinker Software (tinkersoftware.com), with direct consumer sales and an optional future business partnership channel. Partnership terms below are proposals for owner review, not agreed commercial commitments.

## Phase 1 — Production payments
- Owner adds STRIPE_LIVE_SECRET_KEY to the private Codex environment; retain STRIPE_SANDBOX_SECRET_KEY and existing Supabase and Resend configuration.
- Inspect the existing licensing implementation and deployment configuration before changing anything. Confirm Stripe account activation, permissions, website deployment access and production database isolation.
- Create or reuse the approved live product and one-time price (confirm the intended $5.99 price and currency before activation). Make setup idempotent.
- Configure a live webhook and store its signing secret in the server-side secret store. Validate signatures against raw request bodies, payment status, expected price/currency and environment. Deduplicate events and issue entitlements transactionally.
- Redirect Checkout success and cancellation to approved routes on https://tinkersoftware.com rather than exposing the Supabase function as the customer-facing destination. Proposed routes: /paintx/purchase/success and /paintx/purchase/cancel. The website must verify payment server-side; redirects alone must never grant licenses.
- Preserve offline premium access and recovery behavior. Keep test and live keys, webhook secrets, price IDs and entitlement records isolated. Never commit credentials or embed them in the extension.
- Verify sandbox regressions, successful and canceled checkout, delayed/duplicate webhooks, invalid signatures, recovery, offline access and refund handling. Obtain explicit approval before any real-money test or live launch.

## Phase 2 — Proposed partnership models
- Referral partners: unique referral links or codes, with attribution and agreed commissions on eligible settled sales.
- Bulk licensing: organizations purchase a defined number of seats and distribute redeemable licenses.
- Sponsored access: a partner funds premium access for an agreed audience.
- Distribution and co-marketing: approved partner landing pages and campaigns, with branding and support responsibilities documented.

Start with referral attribution and manually reconciled payouts; avoid automated payouts until terms, compliance and economics are validated. No partner commission, discount, exclusivity or payout schedule is approved by this document.

## Phase 3 — Proposed technical architecture
Use the existing backend where appropriate after auditing its schema. Suggested entities: partners, campaigns, referral_attributions, partner_orders, commission_ledger, payout_batches and audit_events. Keep consumer entitlements independent of partner accounting. Store immutable transaction references and explicit environment markers. Use server-side authorization and tenant isolation.

Flow: partner link -> Tinker Software landing page -> validated campaign attribution -> Stripe Checkout -> verified webhook -> entitlement issuance -> commission ledger -> reconciliation -> approved payout. Do not trust client-supplied commission rates or partner identifiers without validation. Define attribution windows and refund/chargeback reversals before launch. Collect minimal personal information and never expose customer payment details to partners.

For bulk seats, use single-use high-entropy redemption tokens stored as hashes, transactional redemption limits, expiry/revocation policies and auditable issuance. Preserve legitimate offline access according to the existing licensing policy.

## Phase 4 — Operations and launch
1. Audit repository and document existing architecture and deployment dependencies.
2. Confirm owner decisions: partner types, pricing, commissions, attribution rules, refund policy, taxes, privacy, branding and support responsibilities.
3. Implement behind disabled-by-default feature flags with migrations and rollback plans.
4. Run sandbox integration tests, cross-partner authorization tests, replay/duplicate tests, redemption concurrency tests and reconciliation checks.
5. Pilot with an approved partner under written terms. Review conversion, net revenue after fees/refunds/commissions, support burden and fraud.
6. Obtain owner approval before enabling live payments, partner payouts or public distribution.

## Codex deliverables
Provide a file-level implementation plan, migration and deployment instructions, secret names (never values), test evidence, rollback procedure and a list of owner-only blockers. Keep changes on bussiness-partnerships; do not merge or deploy without authorization.

## Open questions
The specific partnership arrangement has not been supplied in the available conversation. The models above are candidate designs, not a substitute for the owner's intended deal. Confirm the actual partnership scope before implementing. Production credentials and deployment access have not been independently verified.
