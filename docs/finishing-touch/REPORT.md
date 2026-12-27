# DearPaint private candidate

Implementation complete for private evaluation. Regression qualification remains open. Sales, private checkout and public admission are closed. No publication or production changes.

Source commit `97f53abc247c19634a2231d94f794c0611bf67cb` on finishing-touch. Starting commit `4ca5f82f86d5637293453862bb975110f9da1028`. Approved reference blob `38aa4558f5740bb8e7ce5a872301a211ffa0beea`. The real editor retains its tool icons, menu geometry, native dialogs and system typography. The selector uses two keyboard-accessible buttons. Narrow windows use an extra toolbar row. Existing documents stay open after activation. Open another editor tab to use newly verified tools.

## Install and reproduce

Verify with `sha256sum -c PaintX-licensing-candidate.zip.sha256`. Extract the ZIP into a new folder. In Chrome Extensions enable Developer mode and choose Load unpacked on the folder containing manifest.json. Keep the same folder and profile for subsequent offline checks.

| Build evidence | Result |
|---|---|
| Node 24.22.3 and npm 11.19.1 | npm ci, npm run lint, node tools/extension.cjs and python3 tools/package.py passed. Webpack reported asset size, entrypoint size and performance warnings. |
| Baseline rebuild | 25d2d257af53680aec2333df69cc2c0d7171999e5e2d99c651d6493c02318f91 |
| Two final builds and sidecar verification | 44b4fafd6a52e6b8bca6116634f5cee3b6de679559f13ae4118e85c170e7c8da |
| ZIP | 10,563,459 bytes. All 120 verified entries matched extracted files. Strict packaging checks passed. No reference page, private material or test harness in the inventory. |
| Seven original PNGs | 8,068,692 bytes, 7,546,606 compressed. All identical to originals, decoded in Chromium. Kept original resolution to preserve owner artwork. |
| Manifest | Only name and action title changed. Same 0.2.0 Licensing candidate, icons, permissions, sandbox host and CSP. No new dependencies. |

## Installed Linux Chromium regression

| Gate | Baseline | Candidate |
|---|---|---|
| Entitlements, licensing, sandbox-webhook, license-mail | Passed | Passed. Includes 106 registry decisions, wrong installation, tampering, audience, environment, expiry, checkout URL, amount, pending resume and lock checks. |
| extension.cjs layout | Passed three larger sizes. Image, Layer and View obscured at 533×400 stopped the suite. | Passed 2400×1350, 1280×720, 819×614 and 533×400 without obstruction or overflow. |
| Editor | No complete baseline after layout failure | Passed offline import, handles, text, rotation, stacking, undo/redo, crop, project download/reopen and PNG, JPEG, WebP tests. CONTROLS, LAYERS and CLIPBOARD passed separately. |
| skins.cjs | New | Passed fresh default, Escape focus, actual unsaved brush pixels, layer IDs, tool, history length, zoom and snapshot equality across switches. Preference survived reload and a paid process restart. Invalid value fell back to Screen Glow. No HTTP requests observed during switches. Offline checkout failed closed with retry available. |
| mascots.cjs and installed checks | New | Synthetic priority, corrupt fallback, empty pool, no cross-skin borrowing, stale decode, alpha, aspect and unavailable writes passed. Installed colors and binary dithering passed. WebP and SVG future assets have no installed fixture coverage. |
| Paid offline suites | No repeat baseline | Retouch repair and undo/redo passed. Composite adjustments, masks, styles, cancellation and undo passed. Complex document JSON and PNG stayed equal across switches. DP_FREE_REOPEN opened the six-layer paid project in a clean offline free context with Lasso hidden and identical PNG. |
| Batch Studio | No repeat baseline | Unlimited suite passed with clean preset storage including 100 inputs, failures and cancellation. Repeat runs on the first paid profile failed the Saved locally assertion at unlimited.cjs line 44. One preset persisted and the app rejects duplicate names. Unchanged suite passed on the recovered second profile. No data cleared. |

Run the local scripts under tests/paintx with Node. Pass the absolute extracted directory to extension.cjs and skins.cjs. Use CHROMIUM pointing to the installed Chromium executable. Select CONTROLS, LAYERS or CLIPBOARD individually. Paid suites used a private persistent browser harness with genuine verified profiles and the existing unlimited, composite and retouch modules. DP_FREE_REOPEN takes the same absolute directory. No session or profile data is distributed.

## Private sandbox evidence

Screen Glow opened a hosted Stripe test session in one click. Switched to Floppy Days during the flow. One pending order for the test installation was confirmed at USD 599 cents with live mode false. Private checkout was reclosed. A separate browser completed the same hosted session using Stripe test details. The return page loaded and the scoped database showed paid, license issued and two active installations after recovery. No local activation override. Both profiles selected Lasso offline after reopening. The approved mail worker reported sent on attempt one. Inbox receipt remains unverified. Provider-owned screens and the existing backend email retain their prior product naming.

Payment and second-profile recovery were exercised on the preceding build with SHA-256 273ac181c2d7859dce25e3301f83fc140e112f081683d529ceba579c3a3408c3. The only subsequent runtime change made disabled actions visible during requests. Final extraction passed offline paid suites, management and Floppy Days closed-checkout.cjs with rapid double click, cross-tab lock and no hosted tab for an unadmitted profile. Both temporary admissions were removed. Health showed both purchase flags false and zero active admissions.

## Remaining qualification

Repeat the hosted flow on the final ZIP from both skins, including user cancellation, actual pending resume and concurrent admitted tabs. Verify approved inbox receipt. Exercise revocation against a controlled installation, real sandbox refund/dispute transitions and long offline expiry. No real refund or charge was attempted. Windows and branded Chrome, exhaustive shortcut and command walkthroughs, active selection bounds, scroll/rulers, full contrast and assistive technology review remain outstanding. Keep owner-controlled offline signing-root backup separate. No store or live authorization implied.

[Changed files](changed.txt) · [Archive sizes](package.txt) · [Registry inventory](registry.txt) · [Editor output](editor-results.txt)

[Screen Glow](screen.png) · [Floppy Days](floppy.png) · [Narrow](narrow.png) · [Restore](license.png) · [Private checkout entry before visibility fix](checkout-entry.png) · [Final busy controls](checkout-busy.png) · [Paid](paid.png) · [Manage](manage.png)
