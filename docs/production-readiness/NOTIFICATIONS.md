# DearPaint Gate 3 notification qualification

The owner authorized the smallest change that avoids distributing AlertifyJS while retaining the existing editor and proprietary distribution option. Baseline `bdd1ebf4c05689ca2fc182b2970fdd5d52fcfac6` has the same application as the original production test build from `5402f99d502e63484dbee43dc3e4deb941197fa4`. The tested replacement source is `eee5263a81fb29f1072820cf3b0bb624ff810415`.

## Reason and scope

AlertifyJS 1.14.0 ships GPLv3. GPLv3 permits commercial use, but distributing the integrated library with a proprietary editor raises licensing and corresponding-source obligations. No separate grant was established. [The earlier review](DISTRIBUTION.md) records the alternatives. The new extension contains a local implementation of the four notification operations actually used. There is no new npm dependency. Prior deliveries and historical archives retain their own licensing considerations. This change does not grant new rights in other components or constitute a legal opinion.

The source still contains the historical relative import strings. Webpack intercepts only the exact relative path family ending in `node_modules/alertifyjs/build/alertify.min.js` before module resolution. All 67 modules importing that path were compared byte for byte to the baseline and matched. Their 196 calls use error (167), message (12), success (10) and warning (7). No callers use AlertifyJS dialogs. Existing editor confirmations, save and discard prompts, popups and the separate licensing status UI remain unchanged.

## Complete file inventory

Paths below are relative to the repository unless a directory is specified.

| File | Change |
| --- | --- |
| package.json | Removed only the AlertifyJS declaration. |
| package-lock.json | Removed the corresponding dependency and both lock records. No version upgrades. |
| webpack.config.js | Added one NormalModuleReplacementPlugin rule, shared by both build modes. |
| src/js/main.js | Removed one obsolete external stylesheet import. |
| src/js/libs/notifications.js | Added the four-method adapter, safe text and DOM content, progress updates, dismiss veto, timers and click dismissal. |
| src/css/layout.css | Changed only the existing notice section. Preserved old selectors, appearance, motion and reduced-motion handling. |
| tests/paintx/notifications.cjs | Added the browser comparison harness. It requires the original library outside the new dependency tree. |
| docs/production-readiness/NOTIFICATIONS.md | Added this verification record. |
| docs/production-readiness/DISTRIBUTION.md | Marked the preserved prior analysis as historical. |
| docs/production-readiness/STORE.md | Updated the review checklist for the replacement. |
| docs/production-readiness/REPORT.md | Recorded the current artifact, tests and release limits. |

The eight additional files are the original and replacement screenshots listed below in `docs/production-readiness/notifications/`. No tracked files were deleted. No changes to business logic, backend, signing trust, manifest, tabs, licensing, mascots, skin preferences, permissions, CSP or existing archives.

## Visual and behavioral evidence

Each link shows a 330 × 300 crop of the bottom-right corner at the given browser width and 760 px height. The four lines show progress, successful save, warning and error in order. Each pair had identical PNG bytes. Individual element images and computed geometry, color, font, opacity, transition duration and easing also matched.

| Skin and width | Original | Replacement | Result |
| --- | --- | --- | --- |
| Screen Glow 1280 | [screen-1280-before.png](notifications/screen-1280-before.png) | [screen-1280-after.png](notifications/screen-1280-after.png) | Identical |
| Screen Glow 533 | [screen-533-before.png](notifications/screen-533-before.png) | [screen-533-after.png](notifications/screen-533-after.png) | Identical |
| Floppy Days 1280 | [floppy-1280-before.png](notifications/floppy-1280-before.png) | [floppy-1280-after.png](notifications/floppy-1280-after.png) | Identical |
| Floppy Days 533 | [floppy-533-before.png](notifications/floppy-533-before.png) | [floppy-533-after.png](notifications/floppy-533-after.png) | Identical |

Both versions showed four concurrent notices, 260 px wide, with a 10 px gap, 15 px padding, 500 ms entrance and 250 ms exit. Default, short and extended timers were 5, 2 and 15 seconds. Zero remained persistent. Click, programmatic dismissal, DOM progress content and setContent passed. A separate browser probe checked vetoed dismissal, subsequent dismissal and actual extended expiry within 2 ms of 15 seconds in both versions. The integrated malformed JSON import showed the expected error and automatically dismissed it in both archives. The four-method comparison then exercised isolated copies of the original and adapter inside each loaded editor, without a test hook in the release.

The adapter handles the existing translated label and escaped filename pattern without parsing arbitrary HTML. It also accepts DOM nodes and assigns status or alert roles. This is a compatibility implementation for the current call sites. Unused third-party APIs are outside its scope.

## Tests and build

Node 24.22.3, npm 11.19.1 and Playwright Chromium 1255 on Linux. Use a checkout of the source commit and local dependencies. Do not symlink node_modules. Extract the preserved rollback ZIP into a separate directory. Obtain the original npm build directory from a separate baseline checkout after npm ci. Do not install the original dependency into this checkout.

```sh
npm ci
npm run lint
npm audit --omit=dev
export DEARPAINT_RELEASE=live
node tools/extension.cjs
python3 tools/package.py
unzip -tq DearPaint-production.zip
sha256sum DearPaint-production.zip
unzip -q DearPaint-production.zip -d build/verify-live
mkdir -p build/comparison
node tests/paintx/notifications.cjs "$ORIGINAL_EXTRACTED" "$BASELINE/node_modules/alertifyjs/build" build/verify-live build/comparison
for suite in install extension skins mascot-preview; do
  node "tests/paintx/$suite.cjs" build/verify-live build/comparison || exit 1
done
for suite in trust-path.mjs licensing.mjs entitlements.mjs sandbox-webhook.mjs license-mail.mjs mascots.cjs; do
  node "tests/paintx/$suite" || exit 1
done
```

- Clean install, lint and all listed suites passed. Zero reported npm production vulnerabilities. Three webpack size/performance warnings. 123 files passed the production audit and ZIP checks. No AlertifyJS package marker or customer-facing lifetime wording was found in the extension. The existing upstream attribution is retained.
- Installation opened the homepage once. Restart stayed local. Offline MV3 passed four viewport and zoom cases without obscured controls or overflow, editing, text, rotation, crop, history, save cancellation, separate tabs, project reopen and PNG/JPEG/WebP. Both skins passed cold startup, preference, offline reload and pixel equality. All ten mascots rendered in both skins at 100%, 125% and 150%.
- The signed licensing fixtures passed 106 entitlement decisions, binding, expiry, replay, rejection of wrong mode, catalog, currency and cadence, older pending orders, webhook integrity, duplicate settlement and mail retry. Production returned a verifiable signed enrollment, denied quotes, and returned PENDING for an unknown recovery code. The extracted editor received 409 on a blocked purchase, opened no payment tab and stayed free.
- DearPaint+ exercises ran in a disposable copy with a fresh test-only root, local signed enrollment and claim responses and separate browser profiles. Each profile recovered through the real dialog, then opened a fresh offline editor using the verified lease. The existing unlimited, composite and retouch tests passed. They covered masks, grouping, selection, batches through 100 files, recipes, cancellation, five styles, adjustment layers, composite reopen, clone, heal, remove and undo/redo. No test key entered the production build. This does not test real paid production activation.
- Read-only checks confirmed closed public and private admission, inactive product, healthy production service, 13 configured Stripe webhook event types and verified Resend domain. No orders, events or queued mail at inspection. No infrastructure was changed.

## Archive and rights

The production review ZIP contains exactly the same 123 filenames as the original. Only `dist/bundle.js`, `dist/bundle.js.LICENSE.txt` and `NOTICES.txt` changed. The last two removed the obsolete AlertifyJS header and license entry. The dependency audit reported 37 production records with MIT, Apache-2.0, BSD-3-Clause, ISC and MIT/Zlib declarations. Preserve `MIT-LICENSE.txt`, all remaining bundle and dependency notices and `fonts/LICENSE.txt`. Liberation fonts are SIL OFL 1.1. The GPL-2+ paragraph in the font notice applies to Debian packaging files, which are absent from the extension. No general conclusion about unrelated historical distributions is implied.

## Rollback and release limits

The original working source and its lockfile remain in Git. The original internal ZIP is preserved separately as `DearPaint-rollback-5402f99-internal.zip` with SHA-256 `420e0e63bd469f2689f3a3f0830d330434eb1cc1d2efed3b860e45179caa68d1`. Keep it internal. Verify its hash, save documents, close editor tabs and replace the unpacked files at the same path. Reload the extension in the same profile without clearing storage. A source rollback can revert the adapter commit on production-readiness, followed by clean installation and rebuilding. No database or signing rollback is needed. Never restore the old package to public distribution without resolving its original obligations.

The new package is for owner review with checkout closed. Windows desktop, real payment, hosted Stripe settlement, paid recovery across production profiles and inbox delivery remain unverified. The store privacy, terms and support pages are pending. No real-money tests, public sales or publishing are authorized.
