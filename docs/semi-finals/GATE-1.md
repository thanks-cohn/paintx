# DearPaint Gate 1 verification

## Owner test build

The owner ZIP is DearPaint-Gate-1.zip. Source commit 9761d74e75937ba39954b0c61bb9a04ea6c26bf7 on Semi-Finals-Branch-12302026. SHA-256 `34f4a52ca6acff767d67ce9d17fba90d69256899c24952dda2f4a48e2d0e1ccb`. Private artifacts are in /workspace/shared/downloads with the .zip.sha256 sidecar and DearPaint-Gate-1-handoff.md. Subsequent test and report edits do not affect the package. Gate 2 awaits the owner's explicit verification and approval of this hash. No store upload.

1. Save any existing work. Extract the ZIP into its own folder. In a fresh Chrome profile enable Developer mode at chrome://extensions, click Load unpacked and choose the folder containing manifest.json. The welcome site opens on first install. Click the DearPaint toolbar icon.
2. Draw something and leave it open. Start the $2.99 one-time purchase. This is live. Do not enter payment details. Close Stripe, return to DearPaint and click Resume checkout. The same session should reopen. Keep the payment URL private.
3. Select Cancel checkout. Try Keep checkout first. Then confirm Cancel checkout. Wait for “Checkout cancelled.” Verify your drawing and undo still work and the old link cannot accept payment. A previously open Stripe tab may look unchanged until it contacts Stripe.
4. Use Restore purchase with your own code privately. Alternatively, for the combined path, start another unpaid checkout first, then enter the existing code once in Restore purchase and confirm Cancel checkout and restore. A successful restore uses a real installation slot. Do not purchase again.
5. Save your art before refreshing. Open a new editor tab or reload the saved editor. Try Lasso, Clone and Heal. Restart offline in that profile to check the cached entitlement.

## Final verification, 30 December UTC

The initial checkpoint notes below are historical. The branch was synchronized through 0e98988 before the final clean build. The homepage now uses the exact title “DearPaint — Make a little masterpiece.” The initial install test failed on its older title. tests/paintx/install.cjs was updated to assert the new title and rerun. It is the thirteenth path in the ledger below, modified for the install test only. The final diff from 2bfc56e contains no deletions or renames. Two files differ inside the ZIP, dist/bundle.js for client and dialog logic, and paintx.css for pending controls. All other 121 entries match the original byte for byte, including manifest, worker, artwork and notices. No dependency, permission, trust, price or editor tool changes.

The baseline tag pre-chrome-reconfiguration is annotated (06a2826fbc6ca7c1086c1939586cec6570dbad51) and peels to 2bfc56ee5bd7ba847a5982eb2f04c83ef09f330a, the same as the restored backup branch. Both refs were absent before the requested backup. The original private DearPaint-production.zip and its sidecar remain intact. Both archives passed CRC and SHA-256 verification.

### Commands and environment

Linux, Node 24.22.3, npm 11.19.1, Playwright Chrome for Testing 159, private disposable PostgreSQL with the same postgres@3.4.7 driver used by Edge. Use a detached checkout with local node_modules. The old and new builders write the same internal filename in separate checkouts.

```sh
git worktree add --detach /tmp/g1final 9761d74
cd /tmp/g1final
npm ci
npm run lint
DEARPAINT_RELEASE=live node tools/extension.cjs
DEARPAINT_RELEASE=live python3 tools/package.py
unzip -tq DearPaint-production.zip
unzip -q DearPaint-production.zip -d build/verify-live
mkdir -p build/comparison
export PLAYWRIGHT_BROWSERS_PATH=/tmp/dpbrowsers
for t in trust-path.mjs licensing.mjs entitlements.mjs sandbox-webhook.mjs license-mail.mjs mascots.cjs; do node tests/paintx/$t; done
for t in install extension skins mascot-preview; do node tests/paintx/$t.cjs build/verify-live build/comparison; done
node tests/paintx/notifications.cjs /tmp/dpextracted /tmp/g3adapter/original/build build/verify-live build/comparison
node tests/paintx/checkout-browser.cjs build/verify-live live
export GATE_PG=/tmp/g1db GATE_BASE=/tmp/dpsemi-base GATE_OLD_CLIENT=/tmp/dpsemi-base
node tests/paintx/checkout.mjs
node tests/paintx/checkout.mjs --simulate-live
```

Clean install and lint passed. Production dependency audit reported zero known vulnerabilities. Three webpack performance warnings. The packaging audit checked 37 production dependency records, 123 files, pinned live host, price and root, CSP and forbidden material. All six source suites passed including 106 entitlement decisions. The extracted extension passed first-install and restart, four viewport and zoom cases, offline import, edit, history, crop, rotation, text, PNG/JPEG/WebP, project reopen, separate tabs, both skins and 60 mascot renders. The four notification comparisons matched screenshots, layout, motion, dismissal and timers in both skins at 1280 and 533 pixels. Premium fixture and sandbox checks are detailed below. No live payment, refund, new live activation or live paid email test in this gate.

### Backend and rollback

Compared the downloaded v15 bundle again before mutation with the saved private rollback copy. SHA-256 b77c5ecd4507b927256a72dd3bd1fc0a3cf188dd4033242f355f3fe1ef13e44b. The source baseline for rollback is 2bfc56e. Deployment used the authenticated Supabase management API for the existing projects, applying the additive migration first and uploading only the specified function. Sandbox candidate v1 → v2 → v3. Sandbox licensing v17 and webhook v18 unchanged. Production paintx-licensing v15 → v16. No setting, secret or Stripe catalog changes. Checked all three triggers, active version, exact deployed service source, authenticated health, public admission, signing sequence 1 and active price. Controlled fresh Chrome live buy and resume opened the same hosted session. Stripe readback verified exactly one pinned USD 299-cent one-time item, matching order and both official return URLs. Closing the first tab did not cancel it. Confirmed cancellation with the resumed tab open. Stripe then returned expired, unpaid, no PaymentIntent and no usable URL. No submission of card details to test a stale tab. Supabase had one completed expiry event, no mail sent, no new license and zero slots before and after. A private before/after comparison found all three pre-existing order records unchanged, including the unrelated pending purchase. The inserted image survived and undo worked.

The temporary operator helper /tmp/g1deploy.py checks the current deployed version, sends the migration via POST /database/query only for migrate, and posts multipart source with verify_jwt=false to /functions/deploy for the selected slug. The authenticated protocol verifies installation signatures, issuer and nonces inside the function. Actual production command from the clean checkout was `python3 /tmp/g1deploy.py live 15 . migrate`. Retain the database interlocks, escrow, event ledger and signing infrastructure during rollback. If required, deploy the five baseline files from the detached 2bfc56e checkout with the same flattened imports using `python3 /tmp/g1deploy.py live 16 /tmp/dpsemi-base update` after verifying version and access. This last production reversal was deliberately not performed. The two isolated PostgreSQL runs above exercised reversal and re-upgrade with an order in flight, including old quote, buy, resume and terminal claim. New actions fail closed on the old service. For extension rollback, save work, close editors, replace unpacked files in place with the original verified ZIP and reload the extension in the same profile. Never clear installation storage.

### Interpretation and limitations

Only explicit confirmation requests expiry. An open session remains resumable. Signed replies and the local generation bind the action and browser locks serialize local changes. Server-side transaction locks arbitrate old clients and new claims. A verified payment reuses settlement and wins over restoration. A missing order requires a durable guard. A missing stored session is looked up by original order reference within the creation window, never recreated on resume. Ambiguous or paginated lookups and uncertain payment state retain pending protection. Retry after reconciliation or an authoritative webhook. No assurance of immediate resolution during a provider outage. Restoring an unknown code after cancellation leaves correction available. The pending cancellation marker survives interruption without saving the competing code. A profile that is closed mid-flow may require code re-entry. Tests did not charge a real card, inspect a new live receipt, run native Windows, or force an outage or rollback on production. No customer test slots were released.

### Additional browser fault checks

The interrupted mode of tests/paintx/checkout-browser.cjs simulated a failed tabs.create on a new sandbox buy. The initial harness lacked the original session comparison value and the first network interception method could not reach the proxy. Both stopped test sessions were explicitly cancelled from their original disposable profiles. The final harness captured the authenticated initial response in memory and used the browser transport. Ran `node tests/paintx/checkout-browser.cjs /tmp/g1sblast interrupted` with an extracted build matching the packaged client sources. Restart resumed the identical hosted session, tampered signed cancellation replies and replayed replies were rejected, then a second restart and fresh signed inspection cleared the confirmed expired session. Final read-only check showed no pending sandbox orders. The two controlled test-mode purchases accounted for six sandbox activations across the two qualification runs (12 to 18). Existing live slots stayed at zero.

The final sandbox query showed three slots per controlled paid test order and one successful mail attempt each. No inbox access assumed. The owner verification step is still open.

### Historical checkpoint log

The dated sequence below describes work at earlier revisions, including temporary failures and requests for follow-up. The final results above supersede those interim statuses.

Qualified release 2bfc56ee5bd7ba847a5982eb2f04c83ef09f330a reproduced the 123-file production ZIP from eee5263 with SHA-256 038e3f06158940957db093e163709a8afbbad33c12a21c354f7f85a1f473e908 in a detached clean build. Differences are documentation, backend and tests. Restored missing pre-chrome-reconfiguration branch and annotated tag at 2bfc56e. Work order revision bad6e54 changes only AGENTS.md and SEMI-FINALS-CODEX-REQUEST.md.

The old client blocked alternate recovery while pending and could create on resume. client.mjs and ui.mjs now bind confirmation to a local generation, keep alternate recovery in dialog memory, reconcile cancellation under the installation lock and refresh other tabs. extension/paintx.css handles narrow pending controls. service.mjs separates lookup from creation, checks original Stripe terms, expiry and payment and shares settlement with verified webhooks. Migration 20261230000001_attempts.sql serializes purchases and slot allocation and fences absent attempts. Keep the migration during rollback.

Only sandbox candidate paintx-sandbox-299 updated from v1 to v2 then v3 and sandbox migration applied. Production paintx-licensing v15 untouched. No production migration or new live ZIP yet. Preserve the customer pending order. No change to previous release ZIP.

Node 24.22.3 / npm 11.19.1. tests/paintx/licensing.mjs updated for resume without creation. tests/paintx/checkout.mjs passed disposable PostgreSQL simulations including late buys, lost responses, payment races, rollback and slots. tests/paintx/checkout-browser.cjs runs extracted browser scenarios. Chromium sandbox passed upgrade in place, same-session resume, explicit cancellation, real sandbox test payment, combined restore and offline Lasso. Ten cycles passed. The test input pipe failed after cycle ten. Restarting that same profile and restoring separately passed offline Lasso. The dropped-buy plus failed-cancel case caught an inspect retry issue. v3 returns unresolved without clearance. Retest required.

Next run failures on rebuilt sandbox, verify 3/3 response, finish collision and lifecycle tests, regression suites, rollback and deployment checks before any production rollout. Build live only from isolated committed source. Verify extracted ZIP, controlled unpaid live checkout, ledger, manual checklist and checksum. No Gate 1 approval requested yet.

## Resumed qualification at 45593f6

Read-only checks confirmed the corrected Stripe sandbox credential matches the deployed digest and expected account. Test mode, active USD 299-cent one-time price, previous price lookup and an enabled project webhook passed. Both Supabase projects were healthy and management read-only SQL verified the expected licensing origins. Sandbox had the abandoned-attempt table, production did not. Candidate v3 and production v15 were active. Both deployed public root digests and the production certificate digest matched. The supplied live signer passed a local random challenge against that certificate. No deployed signer challenge or email delivery claimed. Direct PostgreSQL connectivity remained blocked and Resend domain listing was restricted. No production mutation.

Independent git archives of 2bfc56e and 45593f6 used Node 24.22.3 and npm 11.19.1 with npm ci --no-audit --no-fund. The original DEARPAINT_RELEASE=live build and package reproduced the 123-file qualified ZIP hash above. The checkpoint sandbox build used node tools/extension.cjs and python3 tools/package.py. Extraction matched build/paintx recursively. Interim sandbox SHA-256 8915e8ed703dd706a6a1d010a7f605ea8ec0ae1034fef0474a2d9829403b127d is **not** the owner ZIP.

- tools/audit-premium.cjs adds an explicit sandbox argument because the offline default rejects all hosts. Ran node tools/audit-premium.cjs build/paintx sandbox against extracted contents (123 files). Extra host and altered CSP negative fixtures rejected. Prior live audit passed. No packaged changes.
- npm run lint passed in clean source. Ran node tests/paintx/NAME.mjs for entitlements (106 decisions), licensing, license-mail, sandbox-webhook, mascots and trust-path. All passed locally.
- GATE_PG pointing to a private temporary socket and postgres@3.4.7 install, GATE_BASE to the baseline archive, node tests/paintx/checkout.mjs passed using disposable PostgreSQL 16. Simulations include late buys, stale attempts, rollback, processing, lost responses, commit failure, webhook ordering, refunds, capacity and conflicting legacy requests.
- System Chromium failed before service worker startup. Browser qualification pending with Chrome for Testing. No rollout or approval.

## Browser and collision checks after 990cb69

Chrome for Testing 159.0.8154.6 installed with npx playwright install chromium --no-shell. Browser sessions used disposable profiles and the environment HTTPS proxy for online tests. No customer data used. Checked out source separately with git archive. Browser failures with the system Chromium launcher were isolated to missing extension worker startup.

The free install matrix found an obscured toolbar item at 1920×1080 because the pending control was mounted even without a pending attempt. Now insert it after Buy only when applicable and remove it when cleared. No change to permissions, worker or payment logic. Rebuilt the sandbox package with node tools/extension.cjs and python3 tools/package.py. The extracted 123 files passed the sandbox audit. This is a sandbox test artifact only.

- node tests/paintx/extension.cjs with the rebuilt extracted directory passed zoom and layout, image and text edits, undo, imports, project reopen, cancellation and PNG export offline. Premium suites initially failed on the free installation because paid tools were unavailable. In a separate disposable build using an ephemeral test root, signed installation-bound leases and offline browser profiles, UNLIMITED, COMPOSITE, RETOUCH, CLIPBOARD, CONTROLS and LAYERS passed, including Lasso, Clone and Heal. No test keys in release source or deliverables.
- node tests/paintx/skins.cjs on the initial extraction passed both skins, startup preference, canvas comparison and Escape. node tests/paintx/notifications.cjs compared the extracted eee5263 parent and its original AlertifyJS library to the initial sandbox extraction. Both skins at 1280 and 533 matched screenshots, motion, layout, timers and dismissal. Live ZIP regression still required.
- node tests/paintx/checkout-browser.cjs with the rebuilt extraction and single mode passed an unpaid sandbox purchase, browser restart, dismissed confirmation, malformed code, same-session resume, explicit cancellation, cross-tab update and unsaved artwork undo. Only redacted equality recorded. No production session created.
- Disposable PostgreSQL recovery controls passed after adding a post-cancellation sequence with an unknown code, full capacity (3 active before and after), an already inactive fixture, then eligible recovery and lost-response retry with one matching activation. The test counts the paid fixture by license instead of array position. No slots were released.

### Interim file ledger against 2bfc56e

| Path | Change and evidence | Package impact |
|---|---|---|
| AGENTS.md | Modified branch and safety guidance, reviewed against active order | None |
| SEMI-FINALS-CODEX-REQUEST.md | Added gate requirements and acceptance criteria, reviewed manually | None |
| docs/semi-finals/GATE-1.md | Added running evidence and limitations, checked against Git and test outcomes | None |
| extension/paintx.css | Modified narrow pending layout, exercised in both skins | CSS |
| src/js/unlimited/licensing/client.mjs | Modified attempt identity, signed clearance and restore handling, exercised in checkout tests | JS bundle |
| src/js/unlimited/licensing/ui.mjs | Modified pending control and confirmation lifecycle, tested layout and cross-tab updates | JS bundle |
| supabase/functions/paintx-licensing/service.mjs | Modified lookup, expiry and settlement, exercised with disposable SQL and sandbox | Backend only |
| supabase/migrations/20261230000001_attempts.sql | Added serialization and absent-attempt guards, tested locally | Database only |
| tests/paintx/checkout-browser.cjs | Added installed checkout and collision tests, qualification in progress | None |
| tests/paintx/checkout.mjs | Added disposable backend regression fixtures, passed | None |
| tests/paintx/licensing.mjs | Modified resume expectations, passed | None |
| tools/audit-premium.cjs | Modified sandbox validation, positive and negative controls passed | None |

No deletions or renames. Regenerate against the final source before release. Preserve production v15 and the existing customer order. Sandbox approval, live deployment, deployed rollback rehearsal, owner artifact and sign-off remain outstanding.

### Further sandbox evidence and next steps

The rebuilt sandbox ZIP above has interim SHA-256 d0a907011ab2403f699147c6240e5948ef70ecb7fc2ff4b45aa903df972096aa. Do not distribute it as a live build. On its extraction, npm run lint on matching source and both additional checkout-browser.cjs modes passed.

- failures dropped the original launch, injected an unsigned 503 expiry, retried via inspect and obtained signed clearance. Both narrow skins, keyboard focus, duplicate clicks, dismissal during cancellation with no subsequent claim, and a well-formed unknown code after clearance passed. The first repeat stopped during purchase after a claim response. Cancelled that test checkout through the original disposable profile. Repeated with 25-second waits for network-dependent confirmation and stricter redacted stack reporting. All assertions passed.
- stale delayed two actions at the outer Web Lock before acquisition. The initial test instead held the checkout lock and correctly prevented a replacement. After correcting the suspension point, cancelling A and opening B in a separate editor left both delayed actions reporting stale status. No unexpected resume, cancel, buy or tab. B resumed with the same session and was then cancelled explicitly.
- Read-only Supabase CLI functions download with --use-api retrieved production v15. All five files matched 2bfc56e after replacing the licensing import directory with ./ for the two flattened imports in each entry/service file. Repeated GATE_BASE pointing to that downloaded tree with the disposable PostgreSQL test and all rollback simulations passed. The CLI refused sandbox extraction outside the functions directory. The four extracted sandbox files matched the checkpoint. Full sandbox source extraction remains unverified.

Next supply the existing approved sandbox mail recipient as PAINTX_V2_TEST_RECIPIENT in the test environment, verify against deployed metadata without printing values, and use only controlled test-mode purchases. Never rotate the recipient, deployed secrets or signing keys. Finish successful payment and restore, repeated use with the same profile, upgrade and remaining collision checks. Recheck the exact source, migration and rollback before any production operation. No live deployment, final ZIP, final ledger or approval yet.

### Sandbox purchase and upgrade follow-up from 87747b9

The newly supplied approved test recipient matched the existing sandbox recipient digest. The active test key matched the deployed credential and expected account again. Used the extracted d0a90701… sandbox artifact in isolated Chrome for Testing profiles. The external payment helper initially expected only one hosted URL form and then looked for top-level inputs. Both attempts stopped before submission. Resumed the same session, checked the Stripe account, test mode, open unpaid session, single pinned price and USD 299 cents via the API, then submitted the documented Stripe test card once in the hosted frame. No production payment or refund. Stripe reported paid. The sandbox issued an installation-bound license. Read-only SQL scoped to the test order showed one order, one active installation, then one recorded mail attempt and sent=true. Inbox receipt was not inspected.

Built the pre-change sandbox client from 2bfc56e with node tools/extension.cjs and python3 tools/package.py. The upgrade mode of tests/paintx/checkout-browser.cjs started unpaid checkout there, reopened the same profile and extension path on the new extraction, dismissed cancellation, rejected malformed input and resumed the identical session. After explicit cancellation an independent Stripe GET verified expired, unpaid, no payment intent and no usable URL. Cross-tab clearance, unsaved image and undo passed. Supplied the controlled test code to the restore step in memory from the purchasing browser. Claim passed and offline reload enabled Lasso. Read-only SQL then showed two active installations and the same one paid order. No code, URL, private key or installation identifier included in this report.

### Repetition, capacity and rollback evidence

- Ran checkout-browser.cjs cycles in the same profile, using an in-memory recovery handoff instead of stdin. All ten buy → close → resume identical → explicitly cancel sequences passed, including alternating open and closed checkout, restart, artwork undo and cross-tab clearance. A read-only query scoped to the controlled installation found ten distinct orders, all expired without payment or license. Individual Stripe GETs confirmed all ten expired, unpaid, no intent or usable URL. The final restore succeeded, then Lasso loaded offline.
- The approved test license reached 3/3 after that restore. Added capacity mode to tests/paintx/checkout-browser.cjs. A fresh controlled profile entered the code once on a pending purchase, confirmed cancellation and received the separate installation-limit result. Input was empty and editable and a fresh purchase was available. Before and after, the test order had one successful mail attempt and three active installations. No activation was released. Gmail access was unavailable, so inbox delivery remains unverified.
- Extended tests/paintx/checkout.mjs with --simulate-live and optional GATE_OLD_CLIENT for the original 2bfc56e RPC implementation. With GATE_BASE at downloaded production v15, GATE_OLD_CLIENT at the qualified archive and GATE_PG at the private PostgreSQL fixture, ran node tests/paintx/checkout.mjs both with and without --simulate-live. All passed. Previous-client quote, purchase and resume across server reversal and re-upgrade kept one session, new cancellation failed safely on v15, then old claim recognized signed expiry. These are isolated tests using an in-memory Stripe adapter.

## Owner approval · 2026-12-31 UTC

The owner tested a purchase, cancelled a second profile's unpaid checkout and restored the purchase there. Read-only verification confirmed the paid license, second activation and unpaid expiry. The owner authorized Gate 2 after this verification. Approved DearPaint-Gate-1.zip SHA-256 `34f4a52ca6acff767d67ce9d17fba90d69256899c24952dda2f4a48e2d0e1ccb` from 9761d74e75937ba39954b0c61bb9a04ea6c26bf7, with Gate 1 report at 5dbd42c. No permission to upload or publish.
