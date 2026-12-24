# PaintX premium development

This branch, `paintx-premium`, is the owner's authorized premium development branch, created from the immutable free reference `paintx-foundation` at `9fd90e47e2f1536a31b585f7bdb4d66cfab76127`. **Read [PREMIUM_CODEX_REQUEST.md](PREMIUM_CODEX_REQUEST.md) first.** It controls premium scope, priority, JS-only constraints, qualification and deliverables. The original [CODEX_REQUEST.md](CODEX_REQUEST.md) remains the historical foundation methodology and reference; its instruction to work on paintx-foundation does not authorize changes to that branch during this stage.

Use the existing isolated checkout on paintx-premium. Do not create a worktree unless requested. Keep main, paintx-foundation and minipaint-baseline unchanged. Owner authorization is required for changes beyond the approved work order, merges and publication. Read [miniPaint conventions](CLAUDE.md), [test guide](tests/README.md) and [upkeep principle](docs/AGENT_AUTO_UPKEEP.md).

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `node tools/extension.cjs`, then `python3 tools/package.py` (adapt the premium packaging according to the work order; never overwrite the inherited free ZIP). Production output currently goes to build/paintx. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted premium package before updating the ZIP. The existing foundation CI is not a premium qualification run.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable network services or infer permission from this file. No new WebAssembly, ONNX/AI runtime, native runtime or remote code. No Stripe or production licensing enforcement; unlocked developer QA only. Preserve every reachable free-baseline feature and all user data. Push all authorized premium work to this branch, with known limitations and evidence.
