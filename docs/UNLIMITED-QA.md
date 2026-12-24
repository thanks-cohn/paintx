# PaintX Unlimited developer qualification

**Partial qualification, unlocked preview only.** See [build, installation and scope](UNLIMITED.md). No approval for store publication or payments.

## Provenance

- Branch paintx-premium. Build source 9dc580bb1b937898c94004e40987d22f0247c8ac. Manifest v3, version 0.2.0.
- PaintX-premium-dev-unpacked.zip SHA-256 `768ca64245b4785c5e97177769df554ad5a08548f7322d4478f5d83d91872fd6`.
- Foundation archive SHA-256 `2b6c677e49da43bb152501d0ea3d72e093865bc4f8661a561aa4cf2aa46e83af` matched the blob at 9fd90e4. A clean build before implementation matched the unpacked reference recursively. Neither the inherited archive nor dist was rebuilt in place.
- Linux, Node 24.22.3, npm 11.19.1, frozen installation, Playwright 1.65.2, Chrome for Testing 159.0.8154.6. Managed system Chromium 156 did not deliver the extension service worker. The installed runs below use Playwright's local Chrome for Testing in disposable profiles. No system policies were changed.
- Production webpack finished with three size/performance warnings. 111 packaged files, CRC, entry points, license files, CSP, manifest without permissions, emitted asset checks and extracted tree comparison passed. 38 non-dev lock records inventoried. No new dependencies. Main bundle 1,170,859 bytes. Static scans complement the offline request checks and cannot establish every dormant path.

## Results and limits

- Reference installed MV3 and separate HTTP fixture passed the existing extension.cjs import, move, undo, text, layout, geometry, PNG/JPEG/WebP decode, JSON reopen and cancellation checks. Four viewport/zoom samples ranged from 1920×1080 at 80% to 800×600 at 150%.
- Local node tests covered 106 registry entries with injected providers, unknown IDs, module dispatch doubles, recipe validation, naming, geometry, the oversized header guard and repeatable seeded 64×64 PatchMatch restoration. This is not an installed free-provider test.
- Upstream HTTP Playwright under load initially timed out on brush and dodge/burn. Interrupted the remaining run after 7 passes, 2 timeouts, 2 interrupted and 9 unrun. A single-worker rerun with 240 s timeout covered brush.spec.js:385, retouch.spec.js:160, selection.spec.js:413 and text.spec.js:407. **2 passed, 2 failed.** Dodge/burn and wand passed. Brush flow returned 99 where greater than 100 is required. RTL examples differed in 43, 23, 69 and 23 pixels. These failure families predate premium work. No thresholds or assertions were relaxed.
- The zero-tolerance wand fixture formerly drew an antialiased arc. Exact opaque black can exclude partially covered boundary pixels. The fixture now rasterizes the circle from pixel centers, retaining the 120×120 expected bounds and the subsequent range and modification checks. This avoids a browser-dependent fixture, without broadening color tolerance on real images.
- Offline extracted extension checks exercised wand pixels on an imported two-color PNG, switching the five new tools, layer mask creation and toggle history, mask serialization, group and undo, and Pica Lanczos output color. Levels, Curves, Vibrance, Blur, Sepia and Sharpen cancellation preserved exported pixels. Shadow, outer glow, stroke, gradient and color overlays each changed output and undid to the original. These checks do not establish visual quality on every input.

## Still required before release

- Run full free workflow coverage, including external clipboard interoperability, every keyboard binding, toolbar launch, narrow-layout interaction and installed free entitlement injection. Verify no loss when entitlement expires with a dialog or tool active.
- Check transformed, hidden and parent-locked pixels, mask edge cases, clipping, distribution, color replacement, effect reset and apply in partial selections. Inspect actual removal, sampled healing and clone strokes on photographic fixtures. Test cancellation during worker progress and hostile or malformed projects. Worker crops are limited to 2 Mi pixels. Source layers are limited to 16 Mi pixels for heal/remove.
- Test logo and mixed codec batches on large files, collision prompts and near-limit memory. Confirm system Chrome on Linux and Windows, full benchmarks, peak process memory and long sessions. Historical foundation benchmark and smoke counts in QUALIFICATION.md are not premium passes.
- Review third-party redistribution and licensing, especially AlertifyJS. Do not enable deferred formats, recovery, fonts or other Gate C workflows pending qualification. Current scores remain estimates. No test provided evidence of willingness to pay or lower maintenance cost.

## Extracted artifact checks

Lint passed. The extracted preview passed the complete default extension.cjs scenario offline, including the four layout samples. Composite testing reopened a project with a color overlay, mask and all five adjustment kinds in a second tab. The resulting PNG data URL matched exactly. The retouch test used pointer input to remove a 7×7 red spot on a solid 240×160 field with Classic Remove, Automatic Heal and Alt-sampled Clone. All repaired the center, left a distant control pixel unchanged and passed undo and redo.

Batch tests used 64×64 synthetic PNGs with 120×120 output, a text watermark and repeated names. Wall time includes Playwright and browser scheduling. JavaScript heap samples exclude native canvas and decoder allocations.

| Files | Wall ms | JS heap bytes after run |
|---:|---:|---:|
| 1 | 122 | 10,537,671 |
| 10 | 2,190 | 10,606,912 |
| 100 | 43,567 | 7,796,260 |

A separate mixed batch produced one valid 120×80 preview and one reported error. Immediate cancel stopped further work. Project serialization before and after matched. Node tests rejected a PNG header one pixel column over the 16 Mi pixel limit.

## Free checks and paired measurements

The extracted archive also passed CONTROLS, LAYERS and CLIPBOARD with Chrome for Testing. Coverage included malformed input, PNG/JPEG/WebP import, turns, Escape, context commands, denied cut, keyboard deletion, lock and visibility, flips, resize, canvas size, brightness, contrast, picker, fill, eraser, duplicate, last-layer placeholder, shape history, synthetic file drop, ellipse selection, browser cut/undo/paste.

The [first comparison](unlimited-loaded.jsonl) overlapped other tests during the premium leg. It showed 5058 ms to export and decode 4K on the preview versus 932 ms on the reference. To separate scheduling from application behavior, I repeated both legs without other test jobs. The [quiet comparison](unlimited-perf.jsonl) used fresh installed-extension profiles, reference first, one tab per resolution, one observation each. Startup covers navigation through initial render, import covers chooser handoff through application readiness. Times are milliseconds. Heap is JS bytes after exporting PNG and decoding back to the canvas.

| Package | Resolution | Startup | Import | Export + decode | JS heap |
|---|---|---:|---:|---:|---:|
| Reference | 1920×1080 | 1715 | 851 | 227 | 7,852,136 |
| Preview | 1920×1080 | 3020 | 603 | 145 | 8,176,174 |
| Reference | 3840×2160 | 1125 | 716 | 663 | 6,763,001 |
| Preview | 3840×2160 | 887 | 442 | 803 | 6,846,124 |

Both cases produced the same sampled pixel and PNG size as the reference. Cold preview navigation and the 4K export were slower in this sample. Timing variance and test order prevent a no-regression conclusion. Collect repeated alternating cold starts and peak process memory before release.

A repeat of UNLIMITED with recipe and codec checks completed 1/10/100 PNGs in 247/606/6375 ms (10,136,003 / 10,826,539 / 12,156,131 JS heap bytes). It exported and reimported the named recipe, rejected a script field without changing the form, selected a local logo and verified 120×120 decoded preview dimensions and actual JPEG Fill and WebP Exact download signatures. The earlier batch timing overlapped other work. Neither run measures peak memory.
