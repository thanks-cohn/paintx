# DearPaint semi-finals

Work exclusively on `Semi-Finals-Branch-12302026` in thanks-cohn/paintx. Read [SEMI-FINALS-CODEX-REQUEST.md](SEMI-FINALS-CODEX-REQUEST.md) first. It is the sole active work order. Earlier requests and reports are references only. Use this branch for both gates. The only separate repository change is the specified Gate 2 reviewer guide on the website's main branch.

Run Gate 1 only until the owner explicitly approves the delivered test ZIP after user verification. Stop and wait at that boundary. Gate 2 prepares submission materials only. Never upload or publish to the store. Never initiate real charges or refunds. Never disclose secrets or recovery codes.

Manual cancellation only. Closing Stripe leaves the active session resumable. Add one Cancel checkout control and reuse its confirmed server operation for Cancel checkout and restore. Preserve the existing Resume checkout flow for the same session. No tab monitoring, background worker changes, new permissions or automatic expiry requests on close or restart. Keep payment verification and signed reconciliation intact.

Keep changes isolated to checkout cancellation, necessary licensing integration, tests, documentation and approved submission preparation. Preserve the $2.99 one-time purchase, signing trust, offline leases, recovery, activation slots, customer entitlements, user data, all editor modules and tools, both skins, ten mascots and qualified notifications. No unrelated redesign, refactor or new dependencies unless essential and explicitly justified. Branch isolation does not isolate production services. Keep sandbox and live separate.

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `DEARPAINT_RELEASE=live node tools/extension.cjs`, then `DEARPAINT_RELEASE=live python3 tools/package.py` for the owner live ZIP and final submission. Use an isolated clean checkout to protect the original DearPaint-production.zip. Verify build/live, live trust, backend, price and archive contents. Default build/paintx is a sandbox candidate and must never be relabeled for production. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted premium package before updating the ZIP. The existing foundation CI is not a premium qualification run.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable unrelated network services or infer permission outside the active work order. No new WebAssembly, ONNX/AI runtime, native runtime or remote code. Keep payment, entitlement issuance, deployment and publication subject to their qualification gates. Preserve every reachable free-baseline feature and all user data. Push authorized implementation work only to `Semi-Finals-Branch-12302026`, with known limitations and evidence.
