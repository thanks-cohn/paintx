# PaintX qualification and known issues

**Provisional review build.** This report concerns [4a67af7](https://github.com/thanks-cohn/paintx/commit/4a67af7b00e055c882ff4d50e72be43435abafa9). See [installation and test instructions](TESTING.md) and the [source map and data handling](FOUNDATION.md). No Web Store release or merge into main.

- [Direct branch ZIP](../PaintX-foundation-unpacked.zip), 3,006,246 bytes. SHA-256 of PaintX-foundation-unpacked.zip is `2b6c677e49da43bb152501d0ea3d72e093865bc4f8661a561aa4cf2aa46e83af`.
- [Actions run 51562989673](https://github.com/thanks-cohn/paintx/actions/runs/51562989673) and [outer artifact 17758221839](https://github.com/thanks-cohn/paintx/actions/runs/51562989673/artifacts/17758221839). Configured retention 30 days, reported expiry 2027-01-23 10:12:59 UTC. Extract the outer artifact to get the inner ZIP. GitHub reports a different digest for the outer container.
- 110 files, manifest at root. Verified ZIP CRC and entry points, then compared the extracted directory against a fresh webpack build. No manifest permissions. The three production build warnings concern bundle and entry size and webpack performance recommendations.

## Sequential evidence

1. [Baseline](BASELINE.md), commit 0fac015. The untouched source built and ran. Lint and all six benchmarks passed. Initial brush and history run had 49 passes and one failure.
2. [Minimal MV3 adaptation](ADAPTATION.md), ec17c30. Installed-page import, move, undo, text and PNG passed before UI changes. The managed cloud Chromium explicitly blocked unpacked installs. GitHub Actions provided an isolated Linux installation without changing administrator settings.
3. PaintX UI and interactions at 7f2ccd7, installed-package tests from 76f0b87. [First successful native toolbar run](https://github.com/thanks-cohn/paintx/actions/runs/51426682045). Additional testing caught a CSP violation when Pica tried generated workers during resize. **Use 4a67af7 or later**, which selects Pica's JS implementation, guards layer targeting, cancels partial resizes and adds regression coverage. Local lint passed. The local HTTP fixture verifies the resource policy and application behavior separately from extension installation.

### Automated evidence

The installed tests use the locked Playwright 1.65.2 Chrome for Testing build (159.0.8154.6 on Linux), with a fresh profile and offline editor. The cloud HTTP and upstream checks use Chromium 156.0.8078.79. All workflow steps passed on 4a67af7, including both a fresh build and the extracted archive. The installed run covers the corrected Lanczos resize and real clipboard shortcuts.

- tests/paintx/extension.cjs, edit.cjs and files.cjs exercise file chooser import, image resize and rotation handles, direct image-to-text switching, text placement and typing, family and color, text handles, sibling ordering and history. Drawing and crop end at 440×280. Decoded PNG, JPEG and WebP downloads contain yellow text and teal image pixels. PNG and WebP include transparency. JPEG has opaque white background. Tests select quality 89 for JPEG and WebP. Downloads leave the editable document dirty. Separate tabs, canceled New and JSON reopen preserve the expected layer count and types.
- matrix.cjs checks four viewport and zoom combinations, header center-point accessibility and horizontal overflow. Browser zoom uses chrome.tabs.setZoom in the test, with no new extension permissions. The headed workflow opens Chrome's Extensions menu, clicks PaintX using the Linux accessibility tree and exercises the editor while retaining the original tab.
- controls.cjs tests malformed signatures, JPEG and WebP import, 1920×1080 to 1080×1920 including an asymmetric marker and alpha, undo, 180° turns, fit zoom, Escape during movement, right-click selection commands, simulated clipboard denial, pixel deletion and undo.
- layers.cjs covers lock, visibility, flips, both resize targets, canvas bounds, effects, color picker, fill, erase, duplicate and last-layer deletion, undo and drawing a rectangle on a new history branch. clipboard.cjs uses a synthetic DataTransfer, ellipse selection, actual keyboard cut, undo and paste with alpha checks.
- Determinism checks compare the two-layer geometry after four turns, exact colors under fixed transforms, repeated undo/redo and semantic output regions after encoding. Fixtures are synthetic. Replay on a different browser can have different font, color, interpolation and antialiasing results.

### Upstream failures

HTTP smoke subsets on the adapted branch before the last resize patch ran 230 cases, with **227 passed and 3 failed**, zero skipped. The first run covered brush, history and text (64/66). The second covered selection, lock and groups (163/164). Tests outside those runs were not counted. The complete upstream suite was not run. These three failures also reproduced against unmodified code. No assertion was relaxed.

| Reproduce with the adapter in TESTING.md | Observed failure |
|---|---|
| brush.spec.js:385 | Flow accumulation 99 where the assertion needs greater than 100 |
| text.spec.js:407 | Four bidirectional text cases differed by 20–55 pixels against the browser reference, exceeding tolerance 12 |
| selection.spec.js:413 | Magic-wand circle at x=221 with width 118, expected x=220 with width 120. Magic wand is outside the extension menu. |

## Performance

The JSON records are named by stage. baseline.json and final-http.json are initial production benchmark runs. baseline-repeat.json and final-repeat.json repeat the stress cases. All four completed six tests. Brush and move frame medians were 16.7 ms. The initial filtered brush render median rose from 5.1 to 9.7 ms, and filtered ten-layer moves from 60.9 to 104.4 ms. Repeating sequentially after smoke tests ended gave 4.0 versus 2.7 ms and 40.0 versus 35.7 ms. The slowdown did not recur in those measures. Large-image tails varied widely, including a 483 ms worst photo move frame and 1116 ms UI freeze during 24 MP sharpen. The HTTP benchmark includes upstream-only filters. These results do not establish a speed improvement or a bound on stalls.

After the resize correction the six production HTTP benchmarks passed again for each target (http-base-paired.json and http-final.json). Median brush render time was 4.7 ms on both, worst move frame 83 ms on both. Median startup in three contexts first appeared slower at 2234 versus 1514 ms. To check load sensitivity, tests/paintx/load.cjs repeated fresh-context navigation ten times per target, reversing order every other iteration. Median / p95 milliseconds from load.json were baseline 1293.5 / 1558, branch 1391.0 / 1546, package 1274.5 / 1564. This did not reproduce a sustained 20% startup regression. No cause can be assigned from a single cloud machine.

The final synthetic benchmark pairs baseline-final.jsonl with package-final.jsonl. Earlier baseline.jsonl, package.jsonl and the repeat JSONL files retain the exploratory measurements. The production package runs via the test server. Values below are median / nearest-rank p95 milliseconds, ten samples after one warm-up. The latter is the maximum at this sample size.

| Operation | Baseline 1080p | PaintX 1080p | Baseline 4K | PaintX 4K |
|---|---:|---:|---:|---:|
| Decode | 42 / 77 | 14 / 22 | 53 / 181 | 54 / 88 |
| Select image then text | 35 / 73 | 28 / 45 | 29 / 65 | 25 / 32 |
| Three font changes | 99 / 224 | 96 / 101 | 98 / 181 | 95 / 103 |
| Project serialization | 84 / 226 | 25 / 38 | 104 / 246 | 97 / 157 |
| Text rotation | 22 / 113 | 17 / 21 | 28 / 55 | 25 / 44 |
| Undo | 34 / 64 | 29 / 50 | 30 / 36 | 29 / 51 |
| Move preview | 34 / 44 | 32 / 42 | 31 / 36 | 32 / 37 |
| Width preview | 34 / 51 | 33 / 35 | 34 / 37 | 33 / 38 |
| PNG composite and encode | 28 / 72 | 19 / 29 | 80 / 135 | 65 / 144 |

The preview probes mutate geometry and wait two frames. Rotation uses the existing layer action. Fonts use local equivalents, not identical faces across versions. Project serialization excludes disk I/O. Approximate ending JS heap was 6.4–7.8 MB, excluding native image buffers. No sustained memory study or independent timing of the real extension-origin page. Ordinary performance remains provisionally measured.

## Remaining qualification

- **Blocked locally** by managed-browser installation policy. Linux Chrome for Testing evidence is separate. Windows and retail Chrome installation have not been manually qualified.
- **Not tested exhaustively** across keyboard-only menus, every narrow dialog, browser close/reload prompts, OS drop, clipboard permission dialogs, real IME devices, lost pointer capture, rapid focus changes during asynchronous failures, multiselect with nested masks and arbitrary malformed projects. Use the manual sequence in TESTING.md. The upstream suite includes IME and group cases but cannot certify those extension workflows.
- **Inspection only** for several defensive paths. Document turns refuse unsupported geometry such as strokes without a rotation field and non-image layer masks. The current project reader intentionally accepts a limited local subset. Save downloads cannot prove durable storage. Verify the downloaded file before discarding changes. Large files and hostile input remain risks. No guarantee of byte-identical output or recovery after closure.
- **Required follow-up** before unconditional release approval is to investigate the three baseline discrepancies on target Chrome, repeat interactive performance and memory tests under controlled load, and complete outstanding native and edge-case checks. No unrun case is treated as a pass.
