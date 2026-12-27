# DearPaint finishing-touch implementation

Work exclusively on the existing `finishing-touch` branch. The qualified `paintx-release` branch is the preserved licensing baseline; the unlocked `paintx-premium` branch is a development reference only. Follow `FINISHING-TOUCH-CODEX-REQUEST.md` for the active two-skin DearPaint implementation scope. Preserve the licensing qualification requirements, handoff and acceptance evidence in `thanks-cohn/keep-it-simple`; do not treat older work orders as authorization to switch branches or widen scope. `paintx-polish` is an asset and visual-reference source only; selectively transfer approved files without merging the branch. Do not push changes to paintx-release or paintx-premium. Keep sales and public admission closed. Preserve existing free capabilities, document rendering and export, and future-features/BROWSER-SERVICES-ADDENDUM.md.

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `node tools/extension.cjs`, then `python3 tools/package.py`. Production output currently goes to build/paintx. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted premium package before updating the ZIP. The existing foundation CI is not a premium qualification run.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable network services or infer permission from this file. No new WebAssembly, ONNX/AI runtime, native runtime or remote code. Keep payment, entitlement issuance, deployment and publication subject to their qualification gates. Preserve every reachable free-baseline feature and all user data. Push authorized implementation work only to `finishing-touch`, with known limitations and evidence.
