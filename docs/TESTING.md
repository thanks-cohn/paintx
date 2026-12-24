# Build, install and qualify PaintX

## Use the review build

Download [PaintX-foundation-unpacked.zip](../PaintX-foundation-unpacked.zip) using GitHub's Download raw file button on paintx-foundation. Alternatively download the PaintX-foundation artifact from the [Actions workflow](https://github.com/thanks-cohn/paintx/actions/workflows/paintx.yml). GitHub may require sign-in. The artifact is an **outer archive**. Extract it once to get PaintX-foundation-unpacked.zip, then extract that inner ZIP into its own permanent folder. A direct branch download only requires the second extraction.

On Linux use `sha256sum PaintX-foundation-unpacked.zip` and `unzip PaintX-foundation-unpacked.zip -d PaintX`. On Windows use PowerShell `Get-FileHash .\PaintX-foundation-unpacked.zip -Algorithm SHA256` and `Expand-Archive .\PaintX-foundation-unpacked.zip -DestinationPath .\PaintX`. Compare the inner ZIP digest with the [report](QUALIFICATION.md).

In Chrome open `chrome://extensions`, enable Developer mode, choose **Load unpacked** and select the PaintX folder directly containing manifest.json. Leave that folder in place. Open Extensions → PaintX, or pin it and click the icon. A managed browser may prohibit installation. Use an authorized test machine. Do not change administrative policies. Save any work before reloading the extension.

## Source

Use Node 24, npm 11 and Python 3. From a clean paintx-foundation checkout run the following in Linux or a Linux CI runner.

```sh
npm ci --no-audit --no-fund
npm run lint
node tools/extension.cjs
python3 tools/package.py
unzip -t PaintX-foundation-unpacked.zip
unzip -q PaintX-foundation-unpacked.zip -d build/extracted
diff -qr build/paintx build/extracted
npx playwright install --with-deps --no-shell chromium
node tests/paintx/extension.cjs
node tests/paintx/extension.cjs build/extracted
CONTROLS=1 node tests/paintx/extension.cjs build/extracted
LAYERS=1 node tests/paintx/extension.cjs build/extracted
CLIPBOARD=1 node tests/paintx/extension.cjs build/extracted
```

Use a fresh extraction directory. The builder refreshes only its own output. PAINTX_FAST=1 emits unminified production-mode code to build/fast for diagnostics. Never package that directory. tools/package.py sorts paths, fixes ZIP timestamps, checks referenced entry points, CRC, fonts, notices and absence of manifest permissions. zlib versions may change compressed bytes. Compare extracted files too. Do not bundle project fixtures, profiles, maps, historical dist or node_modules.

The launch script uses a disposable persistent profile, waits for the worker and operates offline. The default installed check goes directly to the extension URL. The [workflow](../.github/workflows/paintx.yml) also runs TOOLBAR=1 inside a dedicated Linux Xvfb display, locating Chrome buttons via AT-SPI and clicking them with xdotool. Run that automation only on an isolated desktop. The fixture is generated in memory. Network observation covers session page traffic and console errors on the primary editor. It is not a packet capture. HTTP_FIXTURE=1 CHROMIUM=/usr/bin/chromium fulfills requests from disk under manifest CSP and never certifies installation. Its matrix substitutes equivalent CSS widths. Only the installed matrix calls chrome.tabs.setZoom.

## Upstream regression and timing

Keep [upstream guidance](../tests/README.md) intact. The unchanged default test command targets system Chrome. For Debian Chromium use the commands below. The final command runs all upstream tests when time allows.

```sh
export CHROMIUM=/usr/bin/chromium
npx playwright test -c tests/paintx/upstream.cjs brush.spec.js history.spec.js text.spec.js --workers=3
npx playwright test -c tests/paintx/upstream.cjs selection.spec.js lock.spec.js group.spec.js --workers=3
BENCH=1 npx playwright test -c tests/paintx/upstream.cjs
npx playwright test -c tests/paintx/upstream.cjs
```

For a repeat with exactly the same production bundle use BENCH_PREBUILT=1 together with BENCH=1 after verifying the output directory. To compare with the tag, export the tagged sources to a temporary directory with git archive, supply the same dependencies and copy the tests/paintx adapter and benchmark script. Start `node tests/bench/server.js tests/bench/.build 8135` from the branch and the equivalent on 8136 from the tagged sources. From another terminal run `PERF_PORT=8136 node tests/paintx/perf.cjs` and `PAINTX=1 node tests/paintx/perf.cjs`. Keep the machine idle. These microbenchmarks exercise the HTTP-served package and use internal fixture setup. They do not replace input tests. Median and p95 require the same machine, dimensions, sample counts and browser. JS heap excludes native pixel buffers.

## Manual acceptance

Use a fresh profile with network disabled. Inspect extension errors, DevTools console and Network. Start from the toolbar. Import the asymmetric fixture or your own local image. Drag and resize by its corner, then turn the yellow handle. Place text, type immediately, change family and fill. Return to Select. Drag the image, click a visible glyph, resize and turn the text. Reorder the layers in both directions with all four commands and verify overlap. Draw, crop, undo and redo. Export all formats and check decoded dimensions, visible text and JPEG white fill. Save JSON and reopen in a separate tab. Confirm no changes reach the first tab.

Repeat on Windows and stable Chrome. Check IME composition, partial ranges, focus after menus, keyboard-only access, hidden and locked layers, multiselect, lost capture, Escape, blur, masks on rotated objects, clipboard denial, OS drag/drop, invalid files, large assets, close and reload prompts and recovery after canceling a save. Exercise 1920×1080 at 80%, 1280×720 at 100%, 1024×768 at 125% and 800×600 at 150%. Inspect panels and dialogs as well as the header. Record browser, OS and evidence before marking a check passed.

To check startup variance independently, with both servers running as above, run `node tests/paintx/load.cjs`. Each page uses a fresh browser context. The script reverses test order on alternate iterations, discards one warm-up per target and measures from navigation to an initialized layer registry with no pending render. The branch URL uses the most recent production HTTP benchmark output. The package URL uses the production extension assets with the PaintX startup flag. The three targets share one browser process and OS cache.
