# Production readiness

Baseline and rollback source 85806d10fe22eeb25c432a9dc45390a015e51cb3. Retain PaintX-licensing-candidate.zip (SHA-256 e9e0fc5116a576c05436c44bdf2c097c1d467fea89b8c38fc5bd7c3b29b903cf). Reload its extracted root at the existing unpacked path to roll back without clearing storage.

## Gate 1 passed locally

The extension copied upstream logo markup until JS replaced it and deferred skin selection until parsing finished. Generate DearPaint directly and select the skin before the wrapper. No visibility gate. Trimmed alpha noise (≤10/255) and transparent borders only. Original PNGs remain at baseline.

Node 24.22.3, npm 11.19.1. npm ci, lint, tools/extension.cjs (3 webpack warnings), tools/package.py passed. Temporary ZIP SHA-256 8e5903bdb35adc79c3d5faa41e35ad7a8ee2426806c5ddd4c523998a76fc28cd. Restored inherited ZIP. System Chromium timed out waiting for worker. Playwright Chromium 1255 passed on extraction:

- tests/paintx/mascots.cjs unit checks passed. mascot-preview.cjs rendered 10 × 2 at 100/125/150%, within 60 × 82 rail. [Sheet](g1/mascots-150.png)
- skins.cjs first DOM logo DearPaint on cold [Screen](g1/screen.png), offline [Floppy](g1/floppy.png) refresh and invalid preference Screen fallback. Canvas equality and [narrow](g1/narrow.png) mascot suppression passed.
- extension.cjs offline MV3 passed all four viewport checks (no obscured controls or overflow), editing, undo, PNG/JPEG/WebP, project reopen and separate tabs.

Windows unverified. Gate 2 pending. Live closed.
