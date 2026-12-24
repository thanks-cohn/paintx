# PaintX development

Use the existing isolated checkout on paintx-foundation. Do not create a worktree unless requested. Keep main and minipaint-baseline unchanged. Owner authorization is required for changes, merges and publication. Read [the request](CODEX_REQUEST.md), [miniPaint conventions](CLAUDE.md), [test guide](tests/README.md) and [upkeep principle](docs/AGENT_AUTO_UPKEEP.md).

Node 24 and npm 11. From the checkout run `npm ci`, `npm run lint`, `node tools/extension.cjs`, then `python3 tools/package.py`. Production output goes to build/paintx. Do not commit dist changes. For HTTP debugging run `npx webpack serve --mode development --no-open --port 8090`. The HTTP root is the upstream interface. Extension startup sets the PaintX flag. Test the extracted package before updating the ZIP.

- [Scope, traceability and state](docs/FOUNDATION.md)
- [Build and qualification](docs/TESTING.md)
- [Gate 1](docs/BASELINE.md) and [Gate 2](docs/ADAPTATION.md)
- [Results and open issues](docs/QUALIFICATION.md)

Keep config.layer authoritative, actions undoable, image links immutable and imports local. Respect focus, lock and parent boundaries. Never relax CSP, bypass a failed assertion, enable network services or infer permission from this file.
