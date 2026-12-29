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

## Gate 3 production provisioning — closed, awaiting offline trust

Resumed at 1e066dbfc5098303abd4f81303ddd93a086b2f44. Approved sandbox ZIP checksum still matches the Gate 2 record. No sandbox deployment or changes to earlier branches.

- Production management token and project reference verified against a distinct healthy project with no prior functions or licensing schema. Five migrations applied. All ten licensing tables have RLS. Scoped login can insert orders but cannot update origin or read decrypted vault secrets. Anonymous schema access denied. Edge TLS database commit/rollback passed. Direct pooler access from the workspace was refused, so the supplied administrator DB password was not independently authenticated. Management API provisioning and the separate runtime login succeeded.
- Live Stripe account and original USD 299 one-time price verified. Product remains inactive. Both returns configured as https://dearpaint.online/ after HTTPS 200. Chromium loaded all four images and the DearPaint+ anchor. Neither redirect proves payment. One enabled live Stripe webhook registered for 13 events at the production issuer's /stripe path. Production function paintx-licensing deployed in settlement-only mode. Anonymous client returned 409 CLOSED. Unsigned webhook and unauthorized mail/database requests failed with 503. No orders, events or mail at verification.
- Resend API lists tinker.services as verified. Configured DearPaint sender, recovery encryption and worker secret. Both cron jobs succeeded and the empty mail worker returned HTTP 200. No external email or real payment sent. No hosted signed delivery, paid recovery or inbox receipt claimed.
- Node 24.22.3/npm 11.19.1 install and lint passed. npm audit --omit=dev reported zero known vulnerabilities. Licensing, 106 entitlement decisions, mail, mascots and webhook suites passed, including live-mode fixtures for wrong mode/account, stale or altered bytes, duplicate settlement and private/closed quotes.
- Missing live trust stopped the release build as intended. A separate temporary build used a disposable public key only. A linked dependency tree brought in WebAssembly and failed audit. Clean npm ci with local dependencies resolved it. Production packaging now enforces the audit. Webpack emitted three warnings. 123 files passed package and CSP checks. Extracted fixture passed first install, same-profile restart, four editor viewports, history, text, project reopen, three exports, both skins, offline reload, canvas equality and ten mascots at three scales. The welcome page was isolated before offline request monitoring and the canvas test now waits for completed rendering. No production ZIP or checksum issued. Windows unverified.
- [Store and website review](STORE.md) covers missing disclosures, recovery guidance, support and distribution review. The website's /privacy, /terms and /support returned 404. Changes outside paintx are out of scope.

### Owner action for independent signing trust

If an existing production signing hierarchy exists, use its authorized leaf material. Otherwise copy this checkout to an offline POSIX machine with Node 24. From the repository root run once with a new private directory outside the checkout.

```sh
umask 077
node tools/paintx-trust.mjs "$HOME/dearpaint-live-keys" price_1UrndpIEPFzcNfEOrqMYdELG live
```

Keep offline-root.pk8 offline with a protected backup. Never upload it. Supply only edge-signing.json as a protected Codex secret named DEARPAINT_LIVE_EDGE_SIGNING_JSON. Keep live-trust.json for public key comparison. The leaf certificate lasts one year and must rotate under the same root before expiry. This does not change lifetime entitlement.

After verifying certificate, public root, issuer and key binding, provision the three signing fields, pin only public trust, remove the settlement-only interlock and verify health with sales still closed. Build with DEARPAINT_RELEASE=live for both node tools/extension.cjs and python3 tools/package.py. Verify the extracted archive again before issuing a release checksum. Obtain separate approval before live payment tests, public admission or publishing.

Rollback keeps the product inactive, public admission false and settlement-only interlock on. Retain data, secrets and recovery infrastructure. If retiring the unused deployment, disable its Stripe endpoint and unschedule the two production jobs before removing the function. Never point a production client at sandbox trust.

## Gate 3 signing verified, distribution decision pending

Source 5402f99d502e63484dbee43dc3e4deb941197fa4. Baseline 229878000f9748934a9bd95a938242224ecc9a8d. The preceding offline provisioning request is complete. Do not regenerate the root. Editor, CSS, package files and extension sources match the baseline. [Dependency review and choices](DISTRIBUTION.md).

- Verified the independent production public root, issuer, audience, certificate signature, signer challenge and hosted signed enrollment against the pinned client root. Leaf sequence 1 expires 2027-12-29 22:07:05 UTC. Rotate under the owner-held root before the three-day issuance margin. Entitlement duration and installation limits unchanged.
- Updated the Stripe description to one-time purchase while preserving the existing USD 299 one-time price and inactive product. Production function v4 explicitly checks inactive product state when closed. Sale paths still require active product and enabled admission. Rate-limited recovery stays available independently. Health HTTP 200 confirmed live mode, budget, signing and closed public, private and sandbox admission. Unknown recovery returned PENDING. Extracted checkout returned 409, opened no payment tab and granted no paid tools.
- One live webhook for 13 event types, verified Resend domain, both scheduled jobs successful, zero orders, ledger events or mail at inspection. No real payments, refunds, public checkout, external mail or store publication. Hosted paid activation, actual Stripe delivery, paid second-profile recovery, inbox receipt and native Windows remain unverified.
- Node 24.22.3 and npm 11.19.1. Clean install, lint, production webpack (three warnings), zero reported production dependency vulnerabilities, 123 archive and security checks by file, and all ten suites passed. Suites cover POSIX and Windows path rules, licensing, 106 entitlement decisions, webhook fixtures, mail fixtures, mascots, installation/restart, offline editor at four viewports, both skins and 20 mascot renders per scale at 100/125/150%. Windows path tests used Node win32 semantics on Linux. Only the public trust JSON was committed.
- Internal test archive SHA-256 420e0e63bd469f2689f3a3f0830d330434eb1cc1d2efed3b860e45179caa68d1. Withheld from distribution pending the owner's licensing decision and website disclosures. Homepage returned HTTPS 200. /privacy, /terms and /support still returned 404. No replacement or external website changes.
- Approved sandbox ZIP checksum verified unchanged. Rollback keeps sales disabled and restores the previously qualified unpacked files at their original path without clearing storage. To suspend issuance restore production settlement-only mode. Preserve the production keys, ledger and scheduled recovery services. Never substitute sandbox trust in production.

## Gate 3 notification replacement — technical checks passed, public release on hold

Started at bdd1ebf4c05689ca2fc182b2970fdd5d52fcfac6. Production source [eee5263](https://github.com/thanks-cohn/paintx/commit/eee5263a81fb29f1072820cf3b0bb624ff810415). [Change inventory, visual comparisons, licensing, tests and rollback](NOTIFICATIONS.md).

DearPaint-production.zip SHA-256 `038e3f06158940957db093e163709a8afbbad33c12a21c354f7f85a1f473e908`. The 123-file archive passed integrity checks and a clean rebuild from that commit was byte-identical. Owner-review ZIP, checksum sidecar and original rollback ZIP are kept in the private workspace downloads directory, outside the public Git tree.

All 67 notification consumers remained byte-identical. All four visual pairs matched byte for byte. The free extracted editor, isolated signed DearPaint+ fixtures, licensing, offline, recovery, security and package suites passed. Original sandbox archive verified unchanged. Existing production service, signing trust, Stripe configuration and earlier branches preserved.

Public sales remain closed. HTTPS homepage returned 200, but /privacy, /terms and /support returned 404. Complete the [website and store handoff](STORE.md) before publication. Separate owner approval is required before real payment testing, sales or publishing. Native Windows and actual production transaction, settlement, recovery and email delivery are still unverified.
