# PaintX — Foundation Codex Request

Repository: https://github.com/thanks-cohn/paintx  
Working branch: `paintx-foundation`  
Upstream foundation: https://github.com/viliusle/miniPaint  
Original baseline: `minipaint-baseline` — miniPaint v5.0.1, commit `fd51ccd31060dc7a3e6f6bf6682b217d4079d4f0`.

## 1. Fundamental objective

Transform the existing miniPaint foundation into **PaintX**, a lightweight, elegant, intuitive, locally operating Chrome extension for everyday image editing.

The immediate objective is to deliver an installable, functional extension, with its fundamental operations fully understood, documented, and verified.

This is not a request to reinvent an image editor. Use the existing working miniPaint implementation wherever possible. Preserve its established rendering, transformations, object interactions, layer management, and history systems.

Prefer simplification over reconstruction.

### Governing principles

- Working functionality before additional functionality.
- Proven implementation before experimental implementation.
- Predictability before complexity.
- Transparency before abstraction.
- Intuitive interaction before decorative presentation.
- Maintainability before unnecessary optimization.
- Evidence before claims of completion.

## 2. Establish the upstream baseline

Before modifying the application:

1. Inspect the existing repository, dependencies, license, and architecture.
2. Build and run the unmodified miniPaint baseline.
3. Identify how its fundamental editing features are implemented.
4. Document which requested capabilities already work.
5. Identify existing upstream limitations and defects.
6. Establish functional and performance baselines for comparison against PaintX.

Do not replace functioning upstream systems simply because an alternative implementation appears theoretically preferable.

Retain upstream licensing, attribution, and relevant notices.

## 3. Chrome extension packaging

Create a functional Manifest V3 Chrome extension.

The extension should:

- Open the PaintX editor when its toolbar icon is clicked.
- Operate locally and offline.
- Bundle its required JavaScript, CSS, fonts, and assets.
- Require only permissions necessary for its current functionality.
- Avoid unnecessary installation warnings and permission requests.
- Work without authentication, accounts, subscriptions, or external services.
- Be installable using Chrome's **Load unpacked** functionality.

The user must be able to download the packaged extension from GitHub, extract it, install it, and immediately begin editing an image.

Do not introduce screenshot capture, payment infrastructure, cloud synchronization, or external integrations in this foundation unless explicitly authorized.

## 4. Interface design

Retain a conventional image-editing workspace with a clean, distinct PaintX identity.

The following layout is illustrative, not a rigid implementation specification:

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

### Top toolbar

- File
- Edit
- Image
- Layer
- View
- Undo
- Redo
- Export

Use organized dropdown menus for secondary commands.

### Left toolbar

Make the most frequently used operations immediately discoverable:

- Import Image
- Select / Move
- Crop
- Resize
- Rotate
- Flip
- Add Text
- Draw
- Eraser
- Shapes
- Fill
- Color Picker

### Central workspace

Provide a spacious canvas with clearly recognizable selection boundaries, functional transformation handles, and intuitive zoom and navigation.

### Right sidebar

Provide contextual properties and layer management.

### Responsive behavior

- No overlapping buttons.
- No awkward wrapping.
- No inaccessible controls.
- No unintended horizontal overflow.
- Collapse secondary controls into dropdowns or expandable sections when necessary.
- Preserve access to essential functions at smaller window sizes and browser zoom levels.

Use familiar terminology rather than inventing names for conventional operations.

## 5. Fundamental editing capabilities

| Function | Foundation requirement |
|---|---|
| Import Image | Import supported local images |
| Paste | Paste clipboard images |
| Drag and drop | Import images into the workspace |
| Select | Click and focus objects directly |
| Move | Reposition selected objects |
| Crop | Crop images or the document |
| Resize | Change image or canvas dimensions |
| Rotate | Rotate 90°, 180°, and freely where supported |
| Flip | Horizontal and vertical |
| Draw | Basic freehand drawing |
| Eraser | Erase editable raster content |
| Fill | Apply color to appropriate regions |
| Shapes | Basic geometric shapes |
| Text | Create editable text overlays |
| Layers | Create, select, reorder, and manage layers |
| Undo / Redo | Reliable editing history |
| Zoom / Pan | Navigate without modifying image content |
| Export | Existing PNG, JPEG, and WebP support |

Preserve simple, functioning upstream brightness, contrast, opacity, and selection capabilities where appropriate.

Do not develop additional image codecs, advanced conversion pipelines, or complex new editing systems during this stage.

Where an operation is not supported by upstream or cannot be safely delivered within this scope, document the limitation rather than presenting a nonfunctional control.

## 6. Object selection and focus — critical requirement

This is one of the most important requirements of PaintX.

The user must be able to click an object and immediately interact with it.

### Expected behavior

- Clicking an image selects the image.
- Clicking text selects the text.
- Clicking another object transfers focus naturally.
- Clicking and dragging a selected object moves it.
- Dragging resizing handles resizes the object.
- Using the rotation handle rotates the object.
- Double-clicking editable text permits editing.
- Pressing Delete removes the selected object when appropriate.
- Clicking an available layer selects its corresponding canvas object.

The user must not be required to manually deselect an object, change tools repeatedly, refresh the application, or perform unrelated actions before selecting another object.

Document the complete event and state flow responsible for these interactions.

Specifically identify:

- Pointer event ownership.
- Hit testing.
- Active tool behavior.
- Selected layer identity.
- Keyboard focus versus canvas selection.
- Transformation state.
- Text editing state.
- How ongoing interactions are completed or cancelled.
- How selection transfers between objects.

Do not introduce independent, conflicting sources of selection state.

## 7. Text editing and fonts

Text must remain an editable layer rather than being permanently rasterized immediately after creation.

When the user clicks **Add Text**, text entry should become immediately available.

When a text layer is selected:

- Changing the font applies immediately.
- Changing the font size applies immediately.
- Changing the color applies immediately.
- Changing supported alignment and typography properties updates the text.
- Moving, resizing, and rotating the text functions correctly.
- Switching to an image layer works normally.

Include a small, legally redistributable, locally bundled selection of fonts covering several visual styles.

Suggested initial package:

| Font | Style |
|---|---|
| Inter | Modern sans-serif |
| Roboto | General-purpose sans-serif |
| Lora | Serif |
| Montserrat | Geometric sans-serif |
| Pacifico | Handwritten |
| JetBrains Mono | Monospace |

Verify redistribution licenses and preserve notices.

Do not introduce a large font management infrastructure or hundreds of fonts at this stage.

The purpose of the initial font package is to demonstrate and verify reliable typography switching.

## 8. Layer management

Layer management must be immediately understandable.

Provide:

- Layer selection.
- Layer naming.
- Visibility.
- Opacity.
- Locking.
- Duplication.
- Deletion.
- Clickable upward and downward ordering controls.
- A recognizable layer context menu.

Use these exact ordering labels:

- **Send to Top**
- **Move Up**
- **Move Down**
- **Send to Bottom**

Reordering must affect the actual rendered stacking order immediately without altering the layer's content, coordinates, or dimensions.

Retain the selected layer after reordering.

Each completed ordering operation must be independently undoable.

Disable ordering actions that are unavailable because the layer has already reached the relevant boundary.

If a graphical grabber asset is used, make it independently replaceable without modifying interaction logic.

## 9. Selection tools

Preserve functioning rectangular and elliptical selection tools where supported by miniPaint.

When a user right-clicks inside an active selection, provide a contextual menu containing appropriate existing selection operations, such as:

- Copy
- Cut
- Delete
- Deselect

Only present operations whose semantics are implemented and tested.

Clearly distinguish between selecting a pixel region and selecting an entire layer.

## 10. Canvas and transformation behavior

Distinguish between:

- Canvas dimensions.
- Image dimensions.
- Layer coordinates.
- Object transformations.
- Viewport dimensions.
- Zoom level.

These concepts must not be accidentally conflated.

For example, rotating an entire 1920 × 1080 document by 90° should produce a 1080 × 1920 document without unintended clipping.

Rotating an individual layer must have separately defined behavior.

Dragging an object beyond the canvas boundary must not silently destroy its contents.

Canvas navigation and zoom must not modify the underlying image or create unnecessary undo entries.

Document the transformation mathematics and the boundaries of supported behavior.

## 11. Undo and redo

Undo and redo are mandatory foundation capabilities.

Provide permanent, readily accessible toolbar buttons and conventional keyboard shortcuts.

The history system must support:

- Moving an object.
- Resizing.
- Rotation.
- Cropping.
- Drawing.
- Text modifications.
- Layer reordering.
- Layer deletion.
- Other supported editing operations.

A completed drag gesture should ordinarily produce one meaningful undo operation, not hundreds of intermediate entries.

Selection changes, opening menus, zooming, and scrolling should not unnecessarily pollute editing history.

Preserve the existing upstream history mechanism wherever it is functional.

## 12. Performance requirements

The application should feel responsive during ordinary editing.

Investigate and document the cost of:

- Image decoding.
- Canvas rendering.
- Pointer movement.
- Layer transformations.
- Text rendering.
- Undo history storage.
- Image encoding.
- Project persistence, where applicable.

Avoid:

- Unnecessary full-image encoding during pointer movement.
- Unnecessary persistence writes for every mouse movement.
- Repeated expensive canvas reconstruction.
- Unbounded history allocations.
- Redundant UI reconstruction.
- Artificial interaction locks that prevent users from selecting other objects.

Establish measurable performance baselines using representative image sizes, including approximately:

- 1920 × 1080
- 3840 × 2160

Measure rotation, movement, resizing, and layer switching.

Record the hardware, browser version, test conditions, latency, and observed limitations.

Do not claim performance improvements without measurement.

## 13. Data transparency and privacy

The foundation should prioritize fully local operation.

Document:

- Where imported images exist in memory or storage.
- Whether original image bytes are preserved.
- When image contents are decoded or re-encoded.
- What data is persisted.
- Where project data is stored, if supported.
- What happens when the editor closes.
- What extension permissions exist and why.
- Whether any network requests occur.
- What happens to image metadata during export.
- What happens to transparency during export.
- How each supported format is encoded.

No silent uploads, analytics, telemetry, or external image-processing services.

Do not promise preservation of image metadata, bit depth, color profiles, or exact source bytes unless verified for the particular operation.

## 14. Agent Auto-Upkeep Principle

Establish the **Agent Auto-Upkeep Principle** as a governing engineering standard for PaintX.

The project must be sufficiently understandable that future developers and authorized AI agents can:

1. Identify the relevant subsystem.
2. Understand its intended behavior.
3. Locate its implementation.
4. Understand its dependencies and side effects.
5. Reproduce existing behavior.
6. Modify it safely.
7. Detect regressions.
8. Present evidence of changes for owner approval.

The objective is to minimize dependence on the original developer's personal knowledge.

Future upkeep must not require repeatedly reverse-engineering the entire application.

## 15. Documentation requirements

Create a concise, authoritative documentation system.

| Document | Purpose |
|---|---|
| `AGENTS.md` | Entry point and governing development rules |
| `docs/PRODUCT_SCOPE.md` | Included and excluded functionality |
| `docs/ARCHITECTURE.md` | Subsystems and implementation relationships |
| `docs/FEATURE_MAP.md` | Features mapped to actual source code and tests |
| `docs/STATE_MODEL.md` | Selection, focus, layers, canvas, and history |
| `docs/UPSTREAM.md` | miniPaint provenance and modifications |
| `docs/TESTING.md` | Reproducible testing and qualification procedures |
| `docs/KNOWN_ISSUES.md` | Defects, uncertainties, and limitations |
| `docs/AGENT_AUTO_UPKEEP.md` | Long-term maintenance principle |

Consolidate overlapping documents if doing so improves clarity.

Avoid documentation bloat, redundant descriptions, and speculative architectural diagrams that do not reflect the real implementation.

### Feature traceability

Every exposed editing command should be traceable through the relevant implementation:

```text
User interaction
       ↓
Event handler
       ↓
Editing operation
       ↓
Document or layer state
       ↓
Rendering and history
       ↓
Observable result
```

Adapt this mapping to the actual upstream architecture rather than introducing unnecessary abstraction merely to match the diagram.

## 16. Transparency and determinism audit

Audit every major subsystem.

For each subsystem, document:

- Its purpose.
- Its source location.
- Its authoritative state.
- Its inputs and outputs.
- Its dependencies.
- Its side effects.
- Its known failure conditions.
- Its automated test coverage.
- Its manual qualification status.
- Any remaining uncertainty.

Specifically distinguish:

- Application-controlled deterministic behavior.
- Browser-dependent behavior.
- Hardware-dependent behavior.
- Font-rendering differences.
- Image codec differences.
- External dependency behavior.

Our aspiration is maximum practical transparency, predictability, and determinism.

Do not claim 100% determinism merely because tests pass. Document what is outside the application's control and what guarantees can actually be established.

## 17. Functional qualification

Tests must verify complete user workflows, not merely isolated functions.

### Mandatory end-to-end scenario

Execute the following sequence using actual pointer and keyboard interactions:

1. Open PaintX.
2. Import an image.
3. Select the image.
4. Move it.
5. Resize it using a transformation handle.
6. Rotate it.
7. Add a text layer.
8. Immediately type into the text layer.
9. Change its font.
10. Change its color.
11. Click directly on the image again.
12. Move the image without manually resetting focus.
13. Click the text again.
14. Resize and rotate the text.
15. Send the image to the top.
16. Move the text above the image.
17. Draw on an appropriate layer.
18. Crop the image or document.
19. Undo several operations.
20. Redo those operations.
21. Export the final image.
22. Verify the exported image's actual dimensions and visible contents.

The entire sequence must work without refreshing the page, encountering stale focus, or resetting internal application state.

### Additional qualification

- Repeated switching between image and text layers.
- Deleting selected layers using the keyboard.
- Layer ordering at upper and lower boundaries.
- Undo and redo after multiple different operations.
- Repeated 90° rotations.
- Different browser window sizes.
- Browser zoom changes.
- Clipboard import.
- Offline operation.
- Extension unloading and reopening.
- Export format and image dimension verification.

Test both the application environment and the actual unpacked Chrome extension where possible.

**A test that could not be executed is not a passing test.**

## 18. Strict scope exclusions

Do not implement the following during this foundation stage:

- New TIFF, AVIF, HEIC, RAW, or other specialized codec pipelines.
- Advanced image fidelity analysis.
- PSNR or SSIM.
- Batch processing.
- AI functionality.
- Stripe or payment infrastructure.
- Premium feature gating.
- Cloud synchronization.
- Chutey integration.
- Global screenshot capture.
- Large custom font management systems.
- Elaborate multi-document workspace infrastructure.
- Unnecessary custom rendering engines.

These can be considered after the foundation is proven.

Do not remove underlying upstream code indiscriminately merely because its controls are not currently exposed. First understand its dependencies.

## 19. GitHub deliverables

Work exclusively on `paintx-foundation`.

Deliver:

- Complete source code.
- Reproducible build instructions.
- Pinned dependencies and applicable lockfiles.
- Documentation.
- Automated regression tests.
- Performance qualification results.
- GitHub Actions build workflow.
- An installable extension ZIP.
- A qualification report.

Push completed work to GitHub, retaining nothing essential exclusively in the development environment.

The extension artifact should be named clearly:

`PaintX-foundation-unpacked.zip`

After extraction, `manifest.json` should be directly accessible inside the extension's installation directory.

Provide the exact GitHub Actions artifact download link, its retention information, the associated commit hash, and verified Linux and Windows installation instructions.

Do not merge into `main`, publish to the Chrome Web Store, or create a public release without authorization.

## 20. Definition of done

The foundation is complete when:

- [ ] PaintX can be installed as a Chrome extension.
- [ ] The editor opens and functions offline.
- [ ] All included primary editing tools function.
- [ ] Images and text can be selected interchangeably.
- [ ] Transformation handles work.
- [ ] Fonts and colors apply immediately.
- [ ] Layer ordering works.
- [ ] Undo and redo work.
- [ ] Exported images match intended results.
- [ ] Ordinary editing is responsive.
- [ ] The interface adapts without collisions.
- [ ] The actual implementation is documented.
- [ ] Known limitations are explicitly disclosed.
- [ ] Regression tests are reproducible.
- [ ] The installable ZIP is available on GitHub.

If any requirement remains unverified, identify it explicitly instead of declaring the entire task complete.

---

## Final engineering directive

**Do not chase the appearance of a completed product. Deliver a genuinely working foundation.**

PaintX should initially do fewer things exceptionally reliably rather than many things inconsistently.

Preserve what miniPaint already does well. Simplify what users see. Understand what the application does internally. Expand only after the fundamentals have been proven.

The initial font selection and interface organization are recommendations, not requirements to replace working upstream mechanisms.

**The most important outcome is that we can download PaintX from GitHub, install it, and actually use it from the very first build.**
