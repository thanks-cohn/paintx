# Gate 1 · miniPaint 5.0.1

Immutable minipaint-baseline fd51ccd31060dc7a3e6f6bf6682b217d4079d4f0, confirmed equal to the initial checkout. Only CODEX_REQUEST.md differed on paintx-foundation. Linux, four CPUs, 32 GiB limit, Node 24.22.3, npm 11.19.1, Debian Chromium 156.0.8078.79. npm ci installed 541 packages. Lint passed. Development server returned index and bundle and Playwright saw Layers, State and AppConfig. The production and test builds used clean alternate output directories. See ../CLAUDE.md and ../tests/README.md.

## Reproduce

From the repository root after npm ci, set CHROMIUM=/usr/bin/chromium in the environment. Run npm run lint, then the following. The config adapter changes browser executable and resolves paths relative to the repository. To repeat on the tag, retain just tests/paintx from this commit alongside the upstream tree.

    npx playwright test -c tests/paintx/upstream.cjs brush.spec.js history.spec.js --workers=2
    BENCH=1 npx playwright test -c tests/paintx/upstream.cjs
    node tests/bench/server.js tests/bench/.build 8135
    # second terminal
    node tests/paintx/perf.cjs

Six production benchmark tests passed. See baseline.json. The 24 MP sharpen UI stall reached 908 ms. This is an upstream stress case. Supplemental baseline.jsonl reports [median, nearest-rank p95] milliseconds over ten iterations after one warmup per resolution. The synthetic blue raster plus Hello text uses the upstream server. Decode is an Image.decode call with a varying fragment (browser cache possible). Switch selects both layers in sequence. Rotation and undo target text. x and width measure geometry preview plus two animation frames, not complete gestures. PNG includes composite and browser encoding. Heap is a single approximate JS sample in bytes, excluding native allocations. Smoke tests ran concurrently, so timings include contention. No inference about long-term memory, font switching or persistence.

## Inspection

MIT attribution in MIT-LICENSE.txt. Webpack and Babel build ES modules, jQuery UI helpers and lazy chunks. package-lock.json records runtime packages including ag-psd, pica, file-saver, exif-js, onnxruntime-web, webfontloader and AVIF dependencies. License metadata alone is incomplete. Preserve third-party notices. No server-side account is needed.

Under src/js, main.js constructs app singletons. config and core/base-layers own the document. tools/select already hit-tests and moves visible objects and respects locks. tools/text owns layout and IME but requests web fonts. modules/file/open accepts URLs and data transfer, file/save already separates image export and layered save. modules/edit/copy awaits successful clipboard write before cut. modules/image/rotate expands selected bounds, so document rotation needs a separate action bundle. modules/layer/move already has stack commands, but actions/reorder-layer can change parents. core/base-state queues history and frees discarded actions. Reuse these paths. Exclude remote search, acquisition, AI, specialty codecs and embed access from the extension. Inline theme and libs/popup HTML event attributes need packaged listeners.

Brush and history smoke run took 5.3 minutes. 49 passed, one failed, zero skipped. brush.spec.js:385 measured 99 where flow accumulation requires >100, reproduced with a single worker and the same built server. No assertions changed. Other suites were not run in this gate, to prioritize installed-page coverage given the cost of this subset. The synthetic fixture in tests/paintx/fixture.cjs is for the subsequent gates.
