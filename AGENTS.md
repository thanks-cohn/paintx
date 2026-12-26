# PaintX licensing release

Use the existing `paintx-release` branch. The unlocked `paintx-premium` branch is the development reference. Follow the active work order, handoff, and acceptance criteria in `thanks-cohn/keep-it-simple`. Keep sales and public admission closed. Preserve existing free capabilities, document rendering and export, and future-features/BROWSER-SERVICES-ADDENDUM.md.

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `node tools/extension.cjs`, then `python3 tools/package.py`. Production output currently goes to build/paintx. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted premium package before updating the ZIP. The existing foundation CI is not a premium qualification run.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable network services or infer permission from this file. No new WebAssembly, ONNX/AI runtime, native runtime or remote code. Keep payment, entitlement issuance, deployment and publication subject to their qualification gates. Preserve every reachable free-baseline feature and all user data. Push authorized licensing work to this branch, with known limitations and evidence.
