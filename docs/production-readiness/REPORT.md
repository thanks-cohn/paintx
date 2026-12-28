# Production readiness

Baseline and rollback source 85806d10fe22eeb25c432a9dc45390a015e51cb3. Retain PaintX-licensing-candidate.zip (SHA-256 e9e0fc5116a576c05436c44bdf2c097c1d467fea89b8c38fc5bd7c3b29b903cf). Reload its extracted root at the existing unpacked path to roll back without clearing storage.

## Gate 1 passed locally

The extension copied upstream logo markup until JS replaced it and deferred skin selection until parsing finished. Generate DearPaint directly and select the skin before the wrapper. No visibility gate. Trimmed alpha noise (≤10/255) and transparent borders only. Original PNGs remain at baseline.

Node 24.22.3, npm 11.19.1. npm ci, lint, tools/extension.cjs (3 webpack warnings), tools/package.py passed. Temporary ZIP SHA-256 8e5903bdb35adc79c3d5faa41e35ad7a8ee2426806c5ddd4c523998a76fc28cd. Restored inherited ZIP. System Chromium timed out waiting for worker. Playwright Chromium 1255 passed on extraction:

- tests/paintx/mascots.cjs unit checks passed. mascot-preview.cjs rendered 10 × 2 at 100/125/150%, within 60 × 82 rail. [Sheet](g1/mascots-150.png)
- skins.cjs first DOM logo DearPaint on cold [Screen](g1/screen.png), offline [Floppy](g1/floppy.png) refresh and invalid preference Screen fallback. Canvas equality and [narrow](g1/narrow.png) mascot suppression passed.
- extension.cjs offline MV3 passed all four viewport checks (no obscured controls or overflow), editing, undo, PNG/JPEG/WebP, project reopen and separate tabs.

Windows unverified. Gate 1 pushed and verified at e901b87f4cf4551649766feeea8227c1193eb532.

## Gate 2 qualified for sandbox review only

Source and ZIP share the Gate 2 commit. Resolve it with `git log -1 --format=%H -- PaintX-licensing-candidate.zip` on this branch. SHA-256 of [PaintX-licensing-candidate.zip](../../PaintX-licensing-candidate.zip) is `6b6e11bd01c35ed8c5c72a48b024e17a538473eea4ecc48d54e4d772279fa064`.

- Created active one-time USD 299 price price_1UrldeFrNlGgfku0cprZoBqB on the existing sandbox product. Deployed only paintx-sandbox-299 v1 for candidate sales. Shared signing, admission budgets and order settlement remain in place. Licensing v17 and webhook v18 unchanged. Independent signed quotes matched each pinned ID and returned 599 and 299 respectively. Old pending purchases resume at their recorded price.
- [Hosted Checkout](g2/checkout.png) showed Sandbox, PaintX Unlimited, $2.99. Back reached cancel HTTP 200. [Floppy resume](g2/resume.png) reused the same session. One test card payment returned HTTP 200. Stripe confirmed paid USD 299 payment mode, livemode false. Read-only database verification found paid order at the candidate price, event done and eligible, one license, two slots, mail sent on attempt one. Signed activation and recovery in a second Chromium profile succeeded. Offline reload and Lasso selection passed in [first](g2/activated.png) and [second](g2/recovered.png) profiles.
- Lint, production webpack (3 warnings), packaging (123 files verified) passed. tests/paintx/licensing.mjs passed admission, replay, lease, revocation, price, mismatch and resume cases. entitlements.mjs passed 106 decisions, dispatch and fill. sandbox-webhook.mjs passed signature checks and two signed duplicate deliveries against a completed fixture ledger with no further processing. license-mail.mjs passed recipient restriction, worker and retry tests.
- Extracted MV3 passed extension.cjs (four viewports, editing, history, import, project and three export formats), skins.cjs (first logo, offline refresh, canvas, preferences, narrow), mascot-preview.cjs (20 renders per scale at 100/125/150%) and source mascots.cjs. [Screenshots](g2/)
- Windows and inbox receipt unverified. No Stripe event replay against hosted infrastructure. Closed-endpoint browser test inapplicable to open developer sandbox. No live configuration or publication. Await owner approval.

### Gate 2 recheck for owner review

Started at ff6177b3c769cc6c0cfe3e6c6cc83f1a7c29c517. Verified both gate commits in remote history. Source cf7720125d5ef8cb6689fce72a0633fc00688087 and inherited ZIP match the SHA-256 above. Node 24.22.3 / npm 11.19.1 clean install and lint passed. A linked node_modules changed webpack IDs. With local dependencies the production rebuild (3 warnings, 123 files) matched the committed ZIP byte for byte. Checksum and archive integrity passed.

All eight suites listed above passed again with the same counts, using Playwright Chromium 1255 on the extracted candidate for browser checks. Hosted payment and recovery evidence is from the original Gate 2 run. No repeat payment, infrastructure changes or live work during recheck. Await fresh approval.

### Install or update

Verify SHA-256 with `Get-FileHash .\PaintX-licensing-candidate.zip -Algorithm SHA256`. Extract into a dedicated directory. Enable Developer mode at chrome://extensions and Load unpacked at the manifest.json root. For updates save work, close editor tabs, replace extracted files in the same folder and Reload in the same profile. Preserve extension storage. Test only in Stripe Sandbox. For rollback use the baseline archive above. Preserve candidate orders and keep settlement, claim and recovery available. No shared configuration rollback needed.

## Gate 3 blocked before configuration

Owner approved Gate 2 at cf7720125d5ef8cb6689fce72a0633fc00688087. Corrected the stale checksum sidecar to the Gate 2 SHA-256 above. The archive is unchanged. Both sha256sum -c and unzip -tq passed.

- Replace the live Stripe credential before retrying. A local HTTP header validation error exposed it in tool output before transmission. No authenticated live API check completed.
- Supabase project listing returned only the qualified sandbox. Organization listing returned HTTP 403. Provide access to an isolated production project or provisioning access.
- Both proposed https://tinkersoftware.com/paintx/purchase/ paths (success and cancel) returned the same HTTP 200 script redirecting to /lander as the home page. Functional approved return routes or site access are needed.

No live resources created, transactions, public admission or production archive. No infrastructure rollback required. Keep the approved sandbox ZIP and corrected checksum together.

## Gate 3 retry after owner approval of Gates 1 and 2

Started at 37791e3f4018de5cb2a20b0cbdfaea93ba9b3e18. Sandbox ZIP SHA-256 still 6b6e11bd01c35ed8c5c72a48b024e17a538473eea4ecc48d54e4d772279fa064.

Replacement credential verified by Stripe balance HTTP 200 with livemode true. Created inactive live DearPaint+ product `dearpaint_plus_lifetime` and one-time USD 299 cent price `price_1UrndpIEPFzcNfEOrqMYdELG`. Repeated setup reused both records. Two readbacks confirmed the inactive product and single matching live price with no recurrence. No checkout session, payment link, charge or refund created.

Stopped before deployment on missing prerequisites.

- Supabase projects HTTP 200 listed only the existing sandbox. Organizations HTTP 403. Need a separate production project, its reference and database access, plus management access to deploy functions and secrets. Preserve sandbox credentials.
- Both requested Checkout returns are `https://tinkersoftware.com/dearpaint`. GET returned HTTP 200 with a script redirect to /lander. That response identified itself as parking. Restore routing to the existing site and verify this exact destination before configuring Checkout. No website changes made.
- Resend domains HTTP 200 showed tinker.services verified. Production mail delivery remains untested.

No production backend, webhook, trust profile, release build or production regression run. No public sales or publication. For rollback keep the product inactive and optionally archive its price. No sandbox changes to revert.
