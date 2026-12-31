# Gate 2 | DearPaint 0.3.0 | 31 December 2026 UTC

**Extension package passed.** Final-Branch-Submission starts at approved Semi-Finals-Branch-12302026 commit e7c9378fe5120b709fdaca01a31bf3371e43ad2f. The owner approved the ZIP built from 9761d74e75937ba39954b0c61bb9a04ea6c26bf7. Only checkout-browser.cjs and the Gate 1 record changed between build and approval. The submission has the same 123 paths and bytes, including ZIP metadata. No runtime, version, configuration, licensing, infrastructure or signing change. No store upload.

Private downloads under /workspace/shared/downloads

- DearPaint-Chrome-Web-Store.zip and DearPaint-Chrome-Web-Store.zip.sha256
- SHA-256 34f4a52ca6acff767d67ce9d17fba90d69256899c24952dda2f4a48e2d0e1ccb
- DearPaint-Store-Materials-Final.zip and DearPaint-Gate-2.md. The handoff copy includes remote refs. GitHub draft asset upload returned HTTP 401. Removed the empty draft. Source and materials are versioned separately from private binaries.

## Audit

Reviewed Chrome's [publication instructions](https://developer.chrome.com/docs/webstore/publish), [images](https://developer.chrome.com/docs/webstore/images), [policies](https://developer.chrome.com/docs/webstore/program-policies/policies), [Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use), [privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [test instructions](https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions), [remote code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) and [version format](https://developer.chrome.com/docs/extensions/reference/manifest/version) on the date above.

Root manifest MV3, DearPaint 0.3.0. One purpose, local image editing. First install opens the HTTPS homepage once. The toolbar opens independent editors. No requested API permissions, injection or content scripts. Sole host is the production Supabase origin needed for signed licensing requests, including cancellation. CSP permits scripts only from self, local and data/blob image sources, inline styles and connections to self, data/blob and that origin. Objects, frames, base and form actions blocked. Bundled executable code, remote data only. Archive audit checked 37 production dependency records and notices, excluded secrets, development files, tests and work orders.

Manifest summary matches listing. Compared three RGB 1280×800 screenshots, 440×280 and 1400×560 tiles and matching 128 icon to the editor and listing. Both skins and export UI represented. Free local editing, optional $2.99 one-time purchase (USD), seller, refund conditions, installation limit and online checks disclosed. Privacy answers cover identifiers, purchase state, authentication, IP, processors, retention and recovery. No card entry in editor or upload of artwork to licensing. Publisher must complete dashboard declarations and confirm version eligibility. See docs/chrome-store/SUBMISSION.md.

## Verification and rollback

Two detached clean worktrees at e7c9378, Linux, Node 24.22.3 and npm 11.19.1. Ran the SUBMISSION.md build commands twice. Lint and package audits passed with three webpack performance warnings (asset, entrypoint and recommendations). Both cmp comparisons to Gate 1 passed. SHA-256 and unzip CRC passed. Extracted production archive with unzip -q DearPaint-production.zip -d build/verify-live. Startup and free editing used extracted files. Commands below refer to isolated test fixtures, never production databases.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/tmp/dpbrowsers
mkdir -p build/comparison
for t in trust-path.mjs licensing.mjs entitlements.mjs sandbox-webhook.mjs license-mail.mjs mascots.cjs; do node tests/paintx/$t; done
for t in install extension skins mascot-preview; do node tests/paintx/$t.cjs build/verify-live build/comparison; done
node tests/paintx/notifications.cjs /tmp/dpextracted /tmp/g3adapter/original/build build/verify-live build/comparison
export GATE_PG=/tmp/g1db GATE_BASE=/tmp/dpsemi-base GATE_OLD_CLIENT=/tmp/dpsemi-base
node tests/paintx/checkout.mjs
node tests/paintx/checkout.mjs --simulate-live
node tests/paintx/checkout-browser.cjs /tmp/g1sblast single
```

- Passed install/restart, four editor viewports, drawing, text, layers, undo/redo, image and project I/O, exports, both skins, ten mascots (60 renders), offline checks and four notification screenshot comparisons across two skins and widths. Timers 5000/15000/2000 ms unchanged.
- Passed 106 entitlement/dispatch checks. UNLIMITED, COMPOSITE, RETOUCH, CLIPBOARD, CONTROLS and LAYERS suites passed individually with each named flag set to 1 against the equivalent extracted sandbox build. Temporary extension.cjs harness reused an activated offline sandbox profile and omitted the first-install wait. Assertions unchanged. This covers automated workflows, not a manual examination of every tool on a paid production account.
- Trust paths, signed leases, checkout isolation, webhook and mail fixtures passed. Disposable PostgreSQL including simulated live mode passed old-client rollback, late buys, response loss, stale attempts, collisions, capacity, recovery retries, duplicate and reordered events. Hosted sandbox quote, buy, resume and cancel returned 200. Same session resumed, confirmed cancellation cleared across tabs, artwork and undo retained.
- Gate 1 owner purchase and second-profile restore on these bytes are recorded in GATE-1.md. No new live transaction, email delivery or refund tested in Gate 2. No new backend rollout. Pending previously blocked restore. Explicit cancellation reconciles under lock before restore, retains completed payment and keeps uncertain outcomes pending. See Gate 1 backend and rollback section for the deployed migration, tests and limitations. To recover the approved package use git worktree add --detach /tmp/subA e7c9378 in a fresh location and repeat the verified build above. No database rollback needed.

## Website and remaining actions

thanks-cohn/dearpaint-website main 550bca3644997cb45125bbbe252a26e33f3376d4. From 3eee627, M worker.js adds cancellation and saved-work instructions, moves pricing below features and retains editor-only purchase. M tests/routes.test.mjs checks return text, pricing, no purchase button and reviewer guidance. M tests/browser.cjs checks noindex, unlisted navigation and cancellation copy. No policy or support page changes. npm test passed 13/13. PORT=8871 node tests/preview.mjs and SITE_URL=http://127.0.0.1:8871 node tests/browser.cjs with Playwright Chromium passed all five routes at 320/390/768/1280 px.

HTTPS GET /, /privacy, /terms, /support and /for-reviewers all returned 200. No reviewer links. Live reviewer response has noindex but lacks new cancellation text. Cloudflare deployment credentials unavailable. Deploy the exact main SHA to dearpaint-site and repeat the checklist. Use the included private instructions in the meantime. Supply a dedicated reviewer credential privately. No credentials included.

## Diff ledger

Generated with git diff --name-status, including this report. Against approval only documentation changed. LISTING updates price and pending flow verified against checkout tests. PRIVACY adds cancellation records checked against service behavior. RELEASE marks the prior ZIP historical. REVIEWER describes both restore paths and safe reload checked against the owner and sandbox runs. SUBMISSION contains audited dashboard and reproduction steps. GATE-2 records verification. For each earlier file see GATE-1.md including the install title correction. Against 2bfc56e only dist/bundle.js and paintx.css differ inside the original archive comparison, 121 entries identical. Against approval zero archive differences. Git diff of src excluding licensing against 2bfc56e is empty.

### Approval to submission
~~~
M	docs/chrome-store/LISTING.md
M	docs/chrome-store/PRIVACY.md
M	docs/chrome-store/RELEASE.md
M	docs/chrome-store/REVIEWER.md
A	docs/chrome-store/SUBMISSION.md
A	docs/semi-finals/GATE-2.md
~~~

### Pinned baseline to submission
~~~
M	AGENTS.md
A	SEMI-FINALS-CODEX-REQUEST.md
M	docs/chrome-store/LISTING.md
M	docs/chrome-store/PRIVACY.md
M	docs/chrome-store/RELEASE.md
M	docs/chrome-store/REVIEWER.md
A	docs/chrome-store/SUBMISSION.md
A	docs/semi-finals/GATE-1.md
A	docs/semi-finals/GATE-2.md
M	extension/paintx.css
M	src/js/unlimited/licensing/client.mjs
M	src/js/unlimited/licensing/ui.mjs
M	supabase/functions/paintx-licensing/service.mjs
A	supabase/migrations/20261230000001_attempts.sql
A	tests/paintx/checkout-browser.cjs
A	tests/paintx/checkout.mjs
M	tests/paintx/install.cjs
M	tests/paintx/licensing.mjs
M	tools/audit-premium.cjs
~~~

Verified GitHub Final-Branch-Submission commit b26bbdd7a24c5d43fbd1ad06a40357651f77484a
