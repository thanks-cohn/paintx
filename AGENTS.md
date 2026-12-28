# DearPaint production readiness

Work exclusively on `production-readiness`. Follow `PRODUCTION-CODEX-REQUEST.md` as the sole active work order. All earlier requests and BUSINESS_PARTNERSHIPS.md are historical/reference only; their $5.99 pricing and branch instructions are superseded here. The approved price is $2.99 one time; preserve existing lifetime entitlement semantics and do not implement annual licensing or renewal. Preserve all other branches, the qualified baseline and evidence in thanks-cohn/keep-it-simple. Preserve the existing sandbox and its rate-limited developer admission; branch isolation is not backend isolation. Do not enable public live sales or initiate real charges without explicit owner approval. Live infrastructure configuration is authorized only after sandbox qualification. Preserve signed identity, settlement, recovery, free capabilities, document rendering and export, and future-features/BROWSER-SERVICES-ADDENDUM.md.

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `node tools/extension.cjs`, then `python3 tools/package.py`. Production output currently goes to build/paintx. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted premium package before updating the ZIP. The existing foundation CI is not a premium qualification run.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable unrelated network services or infer permission outside the active work order. No new WebAssembly, ONNX/AI runtime, native runtime or remote code. Keep payment, entitlement issuance, deployment and publication subject to their qualification gates. Preserve every reachable free-baseline feature and all user data. Push authorized implementation work only to `production-readiness`, with known limitations and evidence.
