# PaintX Unlimited 0.2.0 • unlocked developer QA

**NOT for Web Store submission.** This preview carries no payment or production licensing code. Only install in a disposable test profile. Keep independent copies of originals and JSON projects. Do not treat test coverage as a guarantee of data safety.

## Reproduce

Use the existing isolated checkout of `paintx-premium` with Node 24, npm 11 and Python 3. Source for the archive is commit `9dc580bb1b937898c94004e40987d22f0247c8ac`. The archive, tests and evidence are committed separately. The reference ZIP is unchanged from `9fd90e47e2f1536a31b585f7bdb4d66cfab76127`.

```sh
npm ci --no-audit --no-fund
export PLAYWRIGHT_BROWSERS_PATH=0
npx playwright install chromium
npm run lint
node tests/paintx/entitlements.mjs
node tools/extension.cjs
node tools/audit-premium.cjs
sha256sum -c PaintX-premium-dev-unpacked.zip.sha256
unzip -t PaintX-premium-dev-unpacked.zip
unzip -q PaintX-premium-dev-unpacked.zip -d build/extracted
unzip -q PaintX-foundation-unpacked.zip -d build/reference
diff -qr build/paintx build/extracted
node tests/paintx/extension.cjs build/extracted
UNLIMITED=1 node tests/paintx/extension.cjs build/extracted
COMPOSITE=1 node tests/paintx/extension.cjs build/extracted
RETOUCH=1 node tests/paintx/extension.cjs build/extracted
node tests/paintx/compare.cjs
```

Use fresh extraction folders. To regenerate the QA ZIP after checking the build, run `python3 tools/package.py`. It sorts entries, fixes timestamps and modes, verifies CRC and required files and prints SHA-256. Compare extracted trees even when compressors differ. The branch workflow checks the committed archive against a new build and uploads the ZIP and checksum after its checks pass.

Extract the inner ZIP if downloading the Actions artifact. Open Chrome Extensions, enable Developer mode and Load unpacked with the folder containing manifest.json. Use the toolbar action to open a fresh tab. Only the installed page sets PAINTX and enforces extension CSP. HTTP development serves the upstream editor.

## What stays free

The frozen [foundation map](FOUNDATION.md), [test evidence](QUALIFICATION.md) and inherited archive define the reference. The positive list in [features.mjs](../src/js/unlimited/features.mjs) preserves the File, Edit, Image, Layer and View targets, plus the nine visible tools, shape subtools through the shape chooser, and ancillary shortcuts. The reference includes presets, selection modes and modifiers already available, multi-selection and layer-panel behavior, clipboard/drop, project JSON, Liberation fonts and unrestricted PNG/JPEG/WebP import and export. The original menu definition above the PaintX override is a catalog, not a list of shipped features.

| Route | Owner and state | Verification |
|---|---|---|
| Menus, keys, contextual selection and sibling moves, quick controls | config-menu, base-shortcuts, paintx → base-gui → module and State actions | extension, controls, layers, clipboard |
| Tool keys, toolbar, shape chooser | GUI_tools → Activate_tool_action → config.TOOL | controls, layers, unlimited |
| Picker, paste and drop | file/open → signature check → image layer. Project picker checks IDs, parents, dimensions and PNG payloads | files, controls, clipboard |
| Save, recovery of existing edits and export | file/save and base-document-file → shared compositor, JSON and native encoders | files, composite |
| Cutout | lasso, wand and edit/selection → selection mask and action history. Color to Alpha and Replace Color use existing modules | selection, selection-apply, unlimited |
| Retouch | clone, heal, remove → pixel layer, worker and immutable replacement action | retouch, entitlements, unlimited |
| Color, masks, groups, styles and layout | registered image/effects and layer methods → existing previews, actions and layer tree | composite, mask, style, group, adjustment |
| File → Batch Studio | file/batch → isolated canvas and FileSave.encode. Recipe v1 pins resize, color, quality and watermark settings | entitlements, unlimited |

Test names indicate coverage targets. See the separate results for actual runs. To inspect the machine-readable registry run `node --input-type=module -e "import {registry} from './src/js/unlimited/features.mjs'; console.log(JSON.stringify([...registry.values()],null,2))"`. Entries describe command surfaces, not every browser event or internal renderer. Some commands have no default key assignment. The QA state is provisional.

## Upgrade scope and planning estimates

The [work order](../PREMIUM_CODEX_REQUEST.md) defines the 6R + 7V + 4S + 3M weights. These are engineering estimates. No sales or consumer data were collected.

| Family | Recalculated score | Scope |
|---|---:|---|
| Selection and cutouts | 97 | Freehand and polygonal lasso, wand, range, invert, feather, expand, contract, color tools |
| Classic retouch | 90 | Clone, sampled/automatic healing and seeded PatchMatch. Escape cancels worker processing. Work on small patches. Repeated patterns, textures and edges can produce artifacts. |
| Color and effects | 90 | Levels, Curves, Vibrance, auto colors and contrast, histogram, blur, sharpen, sepia. Hue/saturation via adjustment layer. GPU-based denoise withheld pending a qualified CPU path. |
| Batch | 89 | Fit inside bounds, centered Fill or Exact stretch. White matte for JPEG. One active conversion. 100 files maximum, 32 MiB per source, 16 Mi pixels per image and 128 MiB retained downloads. |
| Mask, adjustment and group | 88 | Layer mask lifecycle, five adjustment types, clipping and groups |
| Style and layout | 84 | Shadow, outer glow, stroke, overlays, copy/paste, six alignments and two spacing commands |
| Recipes | 83 | 50 named local presets, JSON import/export. Image logos must be reselected. No external paths or runnable operations. |
| PSD | 78 | Deferred until parser limits, interoperability and lost-field warnings qualify |
| Fonts and templates | 76 | Deferred pending quota and portability tests |
| Export optimization | 76 | Deferred pending bounded search and aligned decode comparisons |
| Snapshots | 73 | Deferred pending transactional retention and failure testing |
| Specialist formats | 64 | Deferred pending decoder and licensing checks |
| Warp and perspective | 64 | Deferred for GPU constraints |

Scores above follow the work order except where noted in the qualification report. AI, ONNX, WASM AVIF and remote services are excluded. Use File → Batch Studio to select images. Files sort by name with stable duplicate order. An ordinal and suffix distinguish downloads. Each result requires a download click and browser collision handling. The preview shows the first success. Cancel discards the in-flight result after its current browser operation. Processing again clears prior links. Presets persist locally, documents do not enter this pipeline.

## Entitlements and next phase

The QA composition root injects an always-allow provider into createAccess. Unknown IDs fail closed. Menu generation, dispatch, registered module methods and tool actions consult the registry. The editor retains the shape chooser exception. Shared render, JSON and export remain independent of entitlement. A future production composition root must replace the provider with verified ownership for a US $5.99 one-time purchase. Keep credentials on a trusted service, verify purchase state there and define offline grace and revocation before shipping. No branch, preference or local key proves payment. Keep existing premium data readable, compositable and exportable when editing access expires. Never flatten it during JSON save. Validate provider changes across active tools and open dialogs before production. Direct internal helper calls and injected-provider tests are not a tamper-proof boundary.

## Dependency and rights review

miniPaint is MIT by ViliusL. Liberation font notices identify Google and Red Hat, SIL OFL. The build retains MIT-LICENSE.txt, fonts/LICENSE.txt, collected dependency notices and webpack notices. Pica's MIT JavaScript kernels and tiler are retained. The build replaces the Multimath backend and excludes the optional worker generator. The GIF MIT notice is collected from its README. No dependency or lockfile change. The dependency inventory includes non-shipped packages such as ONNX Runtime, ag-psd and jsquash. The audit examines every emitted filename and JS for WASM signatures, ONNX filenames, dynamic evaluation and importScripts, plus CSP and permissions. Runtime request assertions are separate.

**Distribution review remains open.** AlertifyJS 1.14.0 declares GPL 3 in its package metadata and ships the GPL text. Review corresponding-source and redistribution obligations before commercial distribution. The MIT license on the upstream project alone does not clear every third-party component. No additional rights grant is assumed for bundled art, source or fonts. Imported images, logos and text remain the user's responsibility.
