# PaintX — Foundation Codex Request

Repository: https://github.com/thanks-cohn/paintx  
Working branch: `paintx-foundation`  
Upstream foundation: https://github.com/viliusle/miniPaint  
Original baseline: `minipaint-baseline` — miniPaint v5.0.1, commit `fd51ccd31060dc7a3e6f6bf6682b217d4079d4f0`.

## 1. Fundamental objective

Transform the existing miniPaint foundation into **PaintX**, a lightweight, elegant, intuitive, locally operating Chrome extension for everyday image editing.

Deliver an installable, functional extension with its fundamental operations fully understood, documented and verified. This is not a new editor built from scratch: retain miniPaint's proven rendering, transformations, object interactions, layer management and history systems. Prefer simplification over reconstruction.

### Governing principles

- Working functionality before additional functionality.
- Proven implementation before experimental implementation.
- Predictability before complexity.
- Transparency before abstraction.
- Intuitive interaction before decorative presentation.
- Maintainability before unnecessary optimization.
- Evidence before claims of completion.

### Scope and authority

This request authorizes a bounded extension adaptation and usability foundation, not a rewrite. The existing upstream architecture and tests are the implementation starting point. Where requirements conflict, prioritize secure operation, preservation of user work, correct editing semantics, and the existing architecture over visual polish. Never silently drop a mandatory requirement; document a genuine limitation and stop short of claiming completion. Do not add unrelated capabilities, parallel state systems, or new frameworks.

Read this entire request and the upstream engineering guide (`CLAUDE.md`) before making changes. Reuse the existing conventions, actions, selectors, shortcuts, tool lifecycle, benchmarks and test harness.

## 2. Establish the upstream baseline and qualify in stages

Use `minipaint-baseline` as an immutable reference, in a separate checkout/worktree if needed. Do not move that tag or modify `main`. Work on `paintx-foundation`.

### Gate 1 — Unmodified upstream

- Inspect dependencies, licenses, architecture, existing engineering guidance and test/benchmark documentation.
- Identify the verified Node/npm toolchain compatible with the lockfile. Use a clean dependency install and source build, not the committed historical `dist/` as proof.
- Run the unmodified application and its existing relevant smoke tests, lint and benchmarks. Run the full upstream suite where resources allow; keep failed, skipped, excluded and blocked results distinct.
- Record existing behavior, limitations, test failures, performance and capability-to-source mappings. Note which desired operations are already available, which need small adaptations, and which are outside the foundation.
- Do not repair unrelated upstream failures merely to obtain a green baseline.

### Gate 2 — Extension adaptation before interface redesign

Create and qualify the smallest MV3 adaptation of the existing editor, including basic import, select/move, text, undo and export. Test actual installed extension pages, not just the HTTP development server. Establish safe local operation and resolve packaging/CSP/asset blockers before cosmetic redesign. Keep this adaptation independently reviewable.

### Gate 3 — Simplify the working editor and qualify PaintX

Expose the approved feature surface, adapt the required interactions, then repeat the baseline and extension qualification with the final package.

Record each gate and changes in separate logical commits with evidence. If a required environment or native installation is blocked, record the blocker, qualify what can genuinely be exercised, and mark the build provisional; do not count the gate as passed or claim a completed foundation. Do not spend the entire budget on unrelated baseline failures or unavailable infrastructure.

Retain upstream licensing, attribution and relevant notices.

## 3. Chrome extension packaging and local operation

Create a Manifest V3 Chrome extension. Its toolbar icon opens a new editor browser tab without replacing an existing session. Each tab owns its own document; no custom multi-document system. Bundle required JavaScript, CSS, fonts, workers and assets; operate offline without accounts or external processing. Request only demonstrably necessary permissions; no broad website access, background monitoring or content-script injection.

**First adaptation checkpoint:** inspect `index.html`, webpack and lazy modules. Move executable inline scripts into packaged files; resolve all resources at the extension origin; verify MV3-compatible production code. Do not evade CSP restrictions with insecure sandboxing, remote code or unnecessary permissions.

Package a clean locked-source build in a separate output directory; do not rely on stale committed `dist/` files. Include only required runtime assets and applicable license notices, not secrets, test fixtures, node_modules or repository metadata. Verify actual unpacked installation, startup and editing operations in a fresh offline profile, inspecting console/CSP and network attempts. No capture, payments, cloud or external integrations.

## 4. Interface design

A clean, distinct PaintX identity. The layout is illustrative, not a rigid redesign:

```text
PaintX | File ▾  Edit ▾  Image ▾  Layer ▾  View ▾ | Undo  Redo  Export
---------------------------------------------------------------------
Import Image         |                           | Properties
Select / Move        |                           | Contextual controls
Crop                 |                           |
Resize               |       Editing canvas      | Layers
Rotate               |                           | Text overlay
Flip                 |                           | Imported image
Add Text             |                           | ↑ ↓ + Delete
Draw / Shapes        |                           |
---------------------------------------------------------------------
Canvas dimensions                                      Zoom level
```

- Top: File, Edit, Image, Layer, View; permanent Undo, Redo, Export. Organize secondary commands in dropdowns.
- Left: Import Image, Select / Move, Crop, Resize, Rotate, Flip, Add Text, Draw, Eraser, Shapes, Fill, Color Picker. Use recognizable labels, or obvious icons with accessible names and tooltips.
- Center: spacious canvas, conspicuous selection outline, working handles, zoom/pan.
- Right: contextual properties and layers.

Reuse upstream toolbar/menu/properties/shortcut infrastructure. Use familiar terminology; no parallel UI state. At narrow sizes collapse secondary controls into dropdowns/expandable sections, not collisions or awkward wrapping. No unintentional page overflow; intentional canvas panning is fine. Preserve keyboard navigation, visible focus, accessible labels, disabled states, Escape dismissal and reachable menus.

Test representative viewport sizes 1920×1080, 1280×720, 1024×768 and 800×600, and actual browser zoom levels 80%, 100%, 125% and 150% (representative combinations, not an exhaustive Cartesian matrix). Essential controls must remain accessible; no phone-optimized editor required.

## 5. Fundamental editing capabilities and feature boundary

Required foundation operations:

| Function | Foundation requirement |
|---|---|
| Import Image | Import supported local raster images; PNG, JPEG and WebP at minimum |
| Paste | Paste clipboard images using the native user-initiated paste event |
| Drag and drop | Import local image files into the workspace |
| Select / Move | Select and reposition objects in Select mode |
| Crop | Crop the document using the proven crop operation |
| Resize | Distinguish layer resize, document image resize, and canvas-size changes |
| Rotate | Rotate document 90° left/right/180°; rotate selected layers separately, freely where supported |
| Flip | Horizontal and vertical, with explicit target |
| Draw | Basic freehand drawing |
| Eraser | Erase appropriate editable raster content |
| Fill | Apply color to appropriate regions |
| Shapes | Basic geometric shapes |
| Text | Create editable text overlays |
| Layers | Create, select, reorder and manage layers |
| Undo / Redo | Reliable editing history |
| Zoom / Pan | Navigate without modifying image content |
| Export | PNG, JPEG and WebP using existing supported encoders and quality controls |

Preserve simple, functioning upstream brightness, contrast, opacity, and selection capabilities as the initial secondary tools. Preserve supported local editable project save/reopen when it can be exposed through the existing implementation. Do not build a new project format or codec pipeline.

Define a compact exposed-feature inventory. Distinguish qualified user-facing features, internally retained upstream dependencies, and intentionally disabled entry points. Do not delete shared upstream code indiscriminately. No new specialized image conversions in this stage.

A required foundation capability cannot silently become optional: if unsupported or unsafe in the existing model, report the precise gap and the smallest acceptable adaptation. A blocked required capability means the foundation is not complete. For explicitly conditional capabilities, hide unavailable controls and document why.

## 6. Object selection and focus — critical requirement

Clicking an object must allow immediate interaction **in Select / Move mode**, not override other tools.

| Active tool | Canvas interaction |
|---|---|
| Select / Move | Select eligible visible objects; drag; resize/rotate handles |
| Text | Create/edit text, then transfer back to Select mode |
| Brush / Eraser | Draw/erase appropriate editable content |
| Crop | Define/adjust crop region |
| Pixel Selection | Define/adjust selection region |
| Shapes / Fill / Color Picker | Apply the active tool's intended operation |

- In Select mode, selecting image↔text requires one ordinary click, not manual deselection, refresh or repeated tool toggles. Allow ordinary direct dragging when supported. Double-click text to edit. Finish pending text modifications without swallowing the next valid selection gesture. Leaving deliberate text/drawing mode may require choosing Select once.
- Follow existing hit tests and stack order: topmost eligible visible object; underlying objects via Layers panel. Hidden layers cannot be canvas hits; locked layers inspectable but not editable.
- Distinguish active tool, active layer, pixel mask and DOM focus; reuse `config.layer`, app registries, `finish_changes()` and existing shortcut/action system. No competing selection authorities or duplicate listeners.
- Text, input and IME focus owns editing keys; Delete, Paste and text undo must not delete/mutate layers accidentally. With canvas focus, Delete removes active selected pixels where applicable; otherwise removes eligible selected layer. Dialogs/menus, pan/zoom do not mutate objects.
- Resolve pointer-up, cancellation, Escape, lost pointer/capture, blur, tool/dialog transitions and async failures without stuck overlays, locks or stale targets. Capture intended layer identity for async work so a later selection cannot redirect a pending change.
- Preserve upstream multiselection with explicit target semantics; no unintended edits to other layers.

Document hit testing, event ownership, selection/focus, tool transitions, transformations, pending commits and cancellation. Qualify actual input workflows, not only internal calls.

## 7. Text editing and offline fonts

Text stays editable. Add Text must offer immediate typing after creation/placement using the established upstream editor. If the text tool needs one placement click, show that mode clearly; after placement typing is live without Apply, extra focus or unrelated actions. A direct Add Text command that creates a layer must focus it immediately.

For selected text, font/size/color and supported typography changes update the intended selected text range, or the entire layer if no range is selected. With no text target, attributes affect the next text object only. Preserve editing focus and text selection, support movement/rotation, distinguish resizing the text box from scaling glyphs, and document history coalescing.

Bundle a small licensed local package (suggested: Inter, Roboto, Lora, Montserrat, Pacifico, JetBrains Mono; documented redistributable equivalents acceptable). Verify actual faces/variants and retain notices. No remote font acquisition or elaborate font manager.

**Known conflict:** `src/js/tools/text.js` uses WebFontLoader's Google font path. Adapt it to the actual packaged font files, register/load before measuring, invalidate existing metrics/render caches as needed, report failures visibly and prevent stale async font completion from targeting the wrong layer. Rapid dropdown changes must resolve to the latest intended font. Disable remote font paths. Verify actual font rendering and export in a fresh offline profile, not merely dropdown labels. Test typing, text ranges, IME, typography, focus switching, handles and undo/redo.

## 8. Layer management

Provide selection, naming, visibility, opacity, locking, duplication, deletion and clickable up/down controls. The context menu must visibly include:

- **Send to Top**
- **Move Up**
- **Move Down**
- **Send to Bottom**

Use existing tree/sibling ordering and actions, not a separate order array. Reorder in the same parent stack; Top/Bottom mean first/last applicable sibling. Upstream `actions/reorder-layer.js` may enter/leave groups; scope PaintX commands to prevent silent reparenting, retaining upstream group semantics internally. Grouping controls may remain hidden. Respect existing lock behavior; define multi-selection behavior explicitly rather than modifying unintended layers.

A completed ordering operation must be a single meaningful undo step, not many asynchronous Move Up actions. Retain content, coordinates, dimensions, parent, selected layer and unaffected siblings' relative order. Disable boundary operations; verify actual rendered stacking as well as row order and undo/redo. Check zero/one remaining layers and deletion. If using a grabber, make its asset replaceable and provide real drag functionality or avoid a misleading drag affordance.

## 9. Selection tools

Preserve rectangular/elliptical pixel selection. Right-click within a relevant active region offers applicable existing Copy, Cut, Delete, Deselect commands; suppress native context menu only there, provide a keyboard-accessible equivalent, and never override text-input context menus. Distinguish pixel-mask from whole-layer operations.

Reuse existing mask and transform actions. Copy selected pixels from the active layer unless explicitly labeled otherwise; document alpha, empty masks, non-raster/locked targets. Cut must not delete if copying failed. Prefer native paste events and authorized user gestures; if menu paste is unavailable, guide Ctrl+V instead of requesting broad clipboard access. Test masks on transformed layers, copy output, undoable cut/delete and cancellation. Only show working operations.

## 10. Canvas and transformation behavior

Separate canvas/document dimensions, raster dimensions, layer geometry, viewport and zoom. Label the operation target:

- **Rotate Canvas / Document** 90° left/right or 180° rotates the complete composition, including applicable layers and selection, swaps dimensions for quarter-turns without unintended clipping. A full-document 1920×1080 image becomes 1080×1920. The ordinary left-toolbar Rotate command defaults to this clearly labeled operation.
- **Rotate Layer** changes selected eligible objects independently with documented canvas policy. Upstream `image/rotate.js` rotates selected layers and expands without shrinking document bounds; it is not equivalent to a complete document quarter-turn. Reuse its geometry/actions when applicable; do not accidentally change all upstream layer-rotation semantics.
- **Resize Image / Document** changes composition dimensions and contents as specified; **Resize Layer** changes object dimensions; **Canvas Size** changes bounds without silently resampling layers.
- Crop the document deliberately and undoably; label layer crop separately if supported. Flip has explicit document/layer target.

Document-level transforms must handle visible and hidden content consistently and define the behavior of locked layers, groups and masks using upstream document-transform conventions; if a target/type cannot be safely transformed, refuse the operation before any partial mutation with a clear reason. Layer-only operations honor layer locks. Preserve masks and editable text; no incidental rasterization or destructive off-canvas movement. Rendering/export may clip to document bounds, but off-canvas content is recoverable until explicit destructive crop. Validate dimensions/resource limits before allocation; cancellation/failure preserves usable state.

Document coordinate spaces, pivots, rounding, bounds, text-box resize and aspect ratio. Test single and multi-layer document rotation with asymmetric pixel/orientation fixtures, four quarter-turns, layer rotation separately, masks, alpha, drawing afterward, non-default zoom and undo/redo.

## 11. Undo and redo

Always-visible toolbar buttons and conventional shortcuts. Use existing `app.State.do_action(...)`, actions and `Bundle_action`. No duplicate undo stack. Movement, resize, rotation, crop, draw, text, reorder, deletion and other exposed editing commands must be undoable.

One completed gesture/command = one meaningful history step, with documented coalescing for text/slider editing. Preserve intentional upstream mask/tool/selection history when necessary; no extraneous content undo entries from menus, zoom or scrolling. Document any selection-history semantics. Preserve upstream history limits, compression/freeing and redo invalidation after new edits.

Complete dependent mutations through existing state controller; do not use unrelated persistence/encoding as a global input lock. On failure/cancellation recover consistent layer/render state. Test repeated undo/redo, branching after undo, asynchronous actions, deletion and rendered output/state.

## 12. Performance requirements

Reuse upstream benchmark harness. Compare baseline and PaintX with same machine, browser, fixture/config and warmed/cold conditions. Include 1920×1080 and 3840×2160 image+text fixtures; time rotation, moving, resizing, rapid layer/font switching, decode, export and applicable history/persistence. Target at least 10 measured samples after warm-up where feasible; report sample count, median, slow-tail latency (e.g. p95), visible interaction responsiveness and memory behavior, with environment and measurement limitations.

Avoid encoding/persistence on every pointer movement, redundant canvas/UI reconstruction, unbounded history, and artificial input locks. Preserve caches/history limits unless measurements justify a focused change. Investigate reproducible material regressions (roughly >20% latency as an investigation threshold rather than a universal hardware guarantee), stalls, lost input and memory growth. Report absolute latency and causes; do not claim improvement on noisy/non-comparable results. No new workers/caches/schedulers without need. Unacceptable or unverified ordinary editing performance remains an open qualification issue.

## 13. Data transparency, privacy and document safety

Document image memory/storage, original-byte handling, decoding/re-encoding, persistence, editor closure, permissions, network, metadata, color/alpha and export. No silent uploads, analytics, telemetry or external processing. Disable reachable remote URL/HTML-paste acquisition, online fonts, model download and excluded online functionality; diagrams or hidden buttons alone do not prove local behavior. Preserve sanitization, reject malformed/unsupported files safely and verify actual offline/network behavior. No broad permissions merely to skip user gestures.

- Export creates a new output by default. Never silently overwrite an imported original. Explicit Save to an existing file requires informed intent and necessary browser authorization.
- Separate editable project Save (existing upstream format, if supported) from flattened image Export. Export does not guarantee saved editable layers; don't mark editable work durably saved solely because an image was exported.
- Reuse upstream document-file and dirty tracking. When New/Open replaces modified work, offer save/discard/cancel; cancellation preserves contents. Import Image adds to the current document.
- Use browser-supported unsaved-work protection for native tab close/reload where possible; browser controls warning text/availability. No custom save dialog promise or asynchronous save on unload. Provide explicit Save/Export while open.
- Independent tabs own independent documents; shared settings must not cross-mutate editing state. No new cross-tab workspace/persistence system.
- Test save/export, dirty state, cancellation, supported project reopen, closing/reopening and independent tabs. Verify actual exported MIME/signature, dimensions, visible content, alpha and quality; communicate JPEG background handling. No original-byte, metadata, color profile, bit depth or lossless guarantee without operation-specific evidence.

## 14. Agent Auto-Upkeep Principle

Future developers and authorized agents must be able to locate any subsystem, understand its purpose, authoritative state, inputs, outputs and dependencies, reproduce behavior, modify safely, detect regressions and present evidence for owner approval.

Preserve upstream `CLAUDE.md` and test documentation. For significant PaintX deviations, record upstream behavior, reason, change, impacted code/dependencies, regression coverage and how to revert/reconcile with upstream. Use existing source, commits, feature and provenance docs rather than new bookkeeping infrastructure. Future changes remain owner-authorized; no automatic merge/publish.

## 15. Documentation requirements

Keep a concise authoritative, discoverable documentation system using existing upstream guidance.

| Document | Purpose |
|---|---|
| `AGENTS.md` | Entry point, commands, governing rules, links to upstream guidance |
| `docs/PRODUCT_SCOPE.md` | Exposed, retained-internal and excluded features |
| `docs/ARCHITECTURE.md` | Subsystems, dependencies, data flow |
| `docs/FEATURE_MAP.md` | Features, intended behavior, real source and tests |
| `docs/STATE_MODEL.md` | Selection, focus, layers, canvas, lifecycle and history |
| `docs/UPSTREAM.md` | Provenance, licenses and meaningful deviations |
| `docs/TESTING.md` | Reproducible qualification, benchmark and installation procedures |
| `docs/KNOWN_ISSUES.md` | Defects, uncertainties, reproduction steps and unverified results |
| `docs/AGENT_AUTO_UPKEEP.md` | Long-term maintenance principle |

Paths may be consolidated except the root agent entry point and the Agent Auto-Upkeep principle. Avoid duplication; link relevant existing documentation. Trace exposed commands through interaction → handler → action → state → rendering/history → observable result, reflecting actual implementation rather than introducing layers to match a diagram. Include permissions, offline assets, dependency choices, document safety and performance.

## 16. Transparency and determinism audit

For every major subsystem, identify purpose, source, authoritative state, inputs/outputs, dependencies, side effects, expected error/cancellation behavior, known failure conditions, test links, manual qualification and remaining uncertainty.

Distinguish application-controlled determinism (e.g., command outcomes and state transitions) from browser/hardware/font/codec-dependent rendering and external dependencies. For supported operations, replay fixed input/action sequences and compare state and applicable output (exact pixels where valid under pinned conditions, documented tolerance or semantic checks where appropriate). Report reproducibility limits, original fixture, browser and toolchain versions. Do not promise cross-platform byte-identical rendering or claim 100% determinism merely because tests pass.

Use a simple evidence classification: verified automated, verified manual, inspection only, failed, blocked, or not tested. Preserve the distinction even when qualification evidence is incomplete. The aspiration is maximum practical transparency and predictability, not an unsupported guarantee.

## 17. Functional qualification

Extend upstream Playwright smoke/benchmark suites. HTTP application tests do not certify installed extensions; qualify actual extension-origin pages and actual installed Chrome where available. Acceptance tests use real pointer/keyboard inputs; internal state setup is allowed for fixtures/unit tests, not as a substitute for user interactions. Check state plus rendered/exported output.

### Mandatory end-to-end scenario

1. Open PaintX using its extension icon; import an image.
2. Select, move, resize via handle and rotate it.
3. Add Text (ordinary placement if needed), type immediately, change font and color.
4. Return to normal Select mode, click image and drag it without manually deselecting/resetting.
5. Click text, resize and rotate it.
6. Send image to top, move text above it.
7. Draw on an appropriate layer, crop the document.
8. Undo and redo several operations.
9. Export; verify actual format, dimensions, stacking and visible output.

No refreshing, stale focus, unexplained lost gestures or state resets.

### Additional qualification

- Rapid image↔text switching, IME/text styles/ranges and keyboard focus; overlap, lock/hide, multiselection, layer deletion/boundaries and all four order commands.
- Gesture cancellation, blur/lost input, pending action failures, modal/tool transitions, zoom and manipulation handles.
- 1920×1080→1080×1920 document rotation fixture, multi-layer turns, four quarter-turns, mask/crop/resize, layer rotation separately and undo/redo.
- Clipboard paste/selection Copy/Cut/Delete, denial, local drag/drop, malformed files, offline cold start and real local font rendering.
- Console/CSP, permissions/network, responsive viewport/zoom and keyboard access.
- Save/export/reopen where supported, dirty/cancel, last-layer deletion, independent tabs, closing/reopening.
- PNG/JPEG/WebP output signatures, dimensions, content, alpha/quality, no silent source overwrite.

Rerun applicable baseline tests/benchmarks and full upstream suite where feasible. The upstream changed-test selector is heuristic and depends on the comparison ref/working tree: explicitly select the baseline reference or the required suites so committed changes do not disappear from qualification. Classify unrelated baseline failures and intentional exclusions with evidence. Do not weaken assertions, hide required failing commands or count an unavailable native browser/permission dialog as a pass. If native installation or platform qualification is blocked, report provisional status and exact manual steps. **A test that could not be executed is not a passing test.**

## 18. Strict scope exclusions

Do not implement or expose: new TIFF/AVIF/HEIC/RAW or specialized codec pipelines; PSNR/SSIM/advanced fidelity analysis; batch processing; AI; Stripe/payments/premium gating; cloud/Chutey integration; global screenshot capture; large font management; elaborate multi-document workspace; replacement rendering/history/layer engines.

Upstream contains some excluded capabilities. Disable user-facing entry points across menus, toolbar, search, shortcuts, URL/query and alternate routes, especially network-dependent paths. Preserve shared code/dependencies and unrelated useful tests. No indiscriminate deletion or duplicate architectural layer. Additional functionality and major redesigns require owner authorization.

## 19. GitHub deliverables

Work exclusively on `paintx-foundation`. Push complete source, required local assets/licenses, locked build instructions, documentation, regression tests, benchmark/qualification report, GitHub Actions workflow and installable ZIP in reviewable commits. Keep essential evidence on GitHub, sanitized and using synthetic/licensed fixtures; no secrets or personal images. Respect upstream generated-file conventions.

Artifact: `PaintX-foundation-unpacked.zip`. Verify contents/checksum, `manifest.json` at installation ZIP root and all referenced assets. If Actions wraps it in an outer archive, provide exact extraction steps. Test the extracted package as well as source. Report commit, exact Actions run/artifact link, retention/expiry, checksum and reproducible build instructions. Give Linux/Windows Load unpacked directions from verified layout, distinguishing instructions from actual platform qualification. Disclose failed verification rather than claiming success. Do not merge `main`, create a public release, or publish to Chrome Web Store without authorization.

## 20. Definition of done

- [ ] Gates 1–3 have documented baseline, extension and final qualification evidence.
- [ ] PaintX can be installed as an actual Chrome extension and operated offline.
- [ ] All required primary editing tools function and excluded tools are not exposed.
- [ ] Image/text selection switches correctly in Select mode; drawing/editing modes do not collide.
- [ ] Transform handles work; document quarter-turns have correct dimensions and layer rotation is separate.
- [ ] Bundled fonts genuinely render offline, and text styles apply immediately to the correct target.
- [ ] All four layer ordering operations are correct and undoable.
- [ ] Undo/redo and destructive operations behave predictably.
- [ ] Import, export, original-file protection and supported document lifecycle are verified.
- [ ] Exports match intended format, dimensions and content.
- [ ] Ordinary editing is responsive with documented measured results and no unresolved material regression.
- [ ] Interface remains accessible without collisions in the tested desktop/zoom matrix.
- [ ] Actual implementation and upstream deviations are traceable and understood.
- [ ] Known limitations and all unverified results are explicitly recorded.
- [ ] Regression tests are reproducible, relevant upstream tests preserved, and final package verified.
- [ ] Installable ZIP is available through GitHub Actions with exact installation instructions, checksum and retention information.

Mandatory feature failures, incomplete native qualification, unsafe data handling, or unverified required packaging prevent a claim of complete success. Report the actual status and a bounded remediation/manual qualification path instead. No unsupported claim that a feature, test, or platform has passed.

---

## Final engineering directive

**Do not chase the appearance of a completed product. Deliver a genuinely working foundation.**

PaintX should initially do fewer things exceptionally reliably rather than many things inconsistently.

Preserve what miniPaint already does well. Simplify what users see. Understand what the application does internally. Expand only after the fundamentals have been proven.

The initial font selection and interface organization are recommendations, not requirements to replace working upstream mechanisms.

**The most important outcome is that we can download PaintX from GitHub, install it, and actually use it from the very first build.**
