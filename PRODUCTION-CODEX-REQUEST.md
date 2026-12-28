# DearPaint — final production readiness (three gates)

Repository: thanks-cohn/paintx. Branch: production-readiness only.
This is the sole active implementation request. It supersedes all earlier work orders and scope, including the previous six-gate plan. Preserve existing code and qualified sandbox behavior except for changes strictly necessary below. No merges or modifications to other branches.

**Approved scope:** remove the miniPaint startup flash; prepare/include the three uploaded bottom-left mascots; change the existing one-time DearPaint+ purchase from USD $5.99 to USD $2.99; qualify in sandbox, then configure the same purchase in live Stripe. Preserve the existing lifetime licensing model. No annual expiry, renewal, subscriptions, entitlement redesign or new features.

## Gate 1 — Final visual fixes

- Identify and fix the actual cause of the upstream miniPaint interface/branding appearing before DearPaint during startup or refresh. Apply the existing branding and selected skin before the first visible editor render. No artificial delay or blanket hiding that masks failures. Preserve required upstream legal attribution.
- Prepare the three existing files in assets/mascots: generic-7.png, generic-8.png, generic-9.png. Inspect actual image pixels; remove unwanted backgrounds and halos where needed, crop excess transparent space, preserve artwork, proportions and sufficient resolution for high-DPI display. Do not remove intentional white areas inside the artwork or pre-dither the source. Preserve recoverable originals in Git history. Retain their names and the seven original mascots (ten total). No more artwork is required.
- Use existing automatic packaging, selection, bottom-left positioning, high-quality scaling and Floppy Days dither. Only adjust the mascot placement if strictly necessary to prevent overlap; no sidebar/layout redesign. Controls and canvas take priority in narrow windows.
- Verify cold start, refresh, both skins, offline startup, narrow layout and scaling; check all ten assets are packaged and the three additions appear correctly with no overlap. Record screenshots/startup evidence and run relevant regressions. No rainbow strip restoration or other cosmetic work.

Commit and push the gate only after qualification, then proceed to Gate 2.

## Gate 2 — $2.99 sandbox candidate

- Keep the existing signed licensing, settlement, recovery, installation-slot and offline lease semantics. No new expiration rules. Both existing skins and free editing/export stay free.
- Inspect the current price and mode wiring. At the inspected baseline, client.mjs checks amount 599 twice, ui.mjs displays $5.99, paintx-licensing/index.ts uses amount 599 and requires sandbox, release-profile.mjs uses sandbox-trust.json, and extension/manifest.json and tools/package.py pin the sandbox host. These are starting points, not a mandate to rewrite. Audit other active price text, validation, fixtures and checkout descriptions. Preserve historical reports.
- Create or reuse a dedicated one-time USD 299 Stripe sandbox price. Do not alter or delete the existing 599 price, paid licenses, historical orders or pending sessions. Match each order to its own recorded expected price and amount, and preserve qualified older-build behavior; isolate new candidate configuration if needed. Do not overwrite the shared sandbox configuration in a way that breaks existing builds. Retain rate-limited sandbox developer admission and existing recovery behavior. Do not touch live services in this gate.
- Update the candidate purchase UI, quote validation, server configuration and relevant tests consistently to 299 cents, USD, one-time. Use the existing trusted price-ID, account, mode, raw-signature and server-verified settlement checks; never trust redirect or client-supplied amount as payment proof.
- Run the existing lint, build, editor, skin, mascot, licensing, entitlement, sandbox-webhook, mail and extracted-extension regression tests applicable to this change. Verify a genuine hosted $2.99 sandbox test checkout, cancellation/resumption, signed activation, duplicate settlement safety, recovery including second profile, offline access, and rejection of incorrect price/amount/currency/mode. Check compatibility with the existing sandbox baseline. No real-money transactions.
- Produce a fresh installable sandbox ZIP and SHA-256, with exact source commit, installation/update instructions, screenshots and test evidence. Preserve the inherited candidate as rollback (Git history is sufficient). Record Windows/inbox checks as unverified if unavailable; never claim unrun tests passed.

**Hard stop:** push the qualified sandbox candidate to origin/production-readiness and report the ZIP link and evidence. Wait for the owner's explicit approval of this candidate before starting Gate 3. Do not configure live Stripe before that approval.

## Gate 3 — Same $2.99 purchase, live configuration

After the owner approves Gate 2, verify access to the supplied Codex secret STRIPE_LIVE_SECRET_KEY without printing it. Create or reuse a dedicated live DearPaint+ product/one-time USD 299 price idempotently. Use the existing licensing architecture; only implement the production configuration/adapter changes necessary for the same purchase behavior.

- The inherited build is sandbox-only; switching the Stripe key alone is not sufficient. Configure an isolated production issuer/backend, Stripe live account/product/price, signed webhook, production signing trust, scoped storage/roles and recovery mail. Keep sandbox data, keys, prices, endpoints and test access separate; do not delete or migrate sandbox licenses. Use the existing mode-aware contracts where available. Update the release profile, exact production host allowlist and packaging checks as necessary without broadening permissions or weakening CSP. Fail closed on mixed-mode settings and keep secrets server-side.
- Retain the owner's previously specified TinkerSoftware.com branded return destination if required for live checkout; use the existing site/approved routes where available. No website redesign. If access or production credentials are missing, identify the exact blocker rather than substituting an unapproved domain or claiming live readiness.
- Verify production configuration, mode, price, endpoint signatures, idempotence, recovery and package integrity without making a real charge. Keep public sales closed. Obtain separate explicit owner approval before a real-money test/payment/refund or public admission. Once authorized, qualify actual live checkout, activation, recovery and offline use with the same existing license behavior. Produce a separate production ZIP and checksum, with source commit and installation instructions. Never label a sandbox ZIP as live. No Chrome Web Store submission without separate approval.

## Execution rules

Use Node 24/npm 11 and existing build instructions in AGENTS.md. Record the starting commit and inherited ZIP hash. Keep changes minimal; no unrelated refactors, annual renewal, new skins, palette stripe, new tools, remote campaigns, partnerships, cloud features, new permissions or editor redesign. Preserve future-feature docs, historical evidence and all other branches.

Commit and push each completed gate separately; verify the remote commit. Stop at a failed mandatory test or missing prerequisite; report the blocker, evidence and rollback steps. Never bypass checks. Keep docs/production-readiness/REPORT.md concise and current: gate status, commits, exact test results, artifact/checksum, known limitations and rollback. Do not commit secrets or dist. Do not enable real payments/public sales without the approvals above.
