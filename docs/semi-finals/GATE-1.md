# Gate 1 handoff — work in progress, not approved for release

Resume only on Semi-Finals-Branch-12302026. Read AGENTS.md and SEMI-FINALS-CODEX-REQUEST.md. No Gate 2, live payments, refunds or publication.

Qualified release 2bfc56ee5bd7ba847a5982eb2f04c83ef09f330a reproduced the 123-file production ZIP from eee5263 with SHA-256 038e3f06158940957db093e163709a8afbbad33c12a21c354f7f85a1f473e908 in a detached clean build. Differences are documentation, backend and tests. Restored missing pre-chrome-reconfiguration branch and annotated tag at 2bfc56e. Work order revision bad6e54 changes only AGENTS.md and SEMI-FINALS-CODEX-REQUEST.md.

The old client blocked alternate recovery while pending and could create on resume. client.mjs and ui.mjs now bind confirmation to a local generation, keep alternate recovery in dialog memory, reconcile cancellation under the installation lock and refresh other tabs. extension/paintx.css handles narrow pending controls. service.mjs separates lookup from creation, checks original Stripe terms, expiry and payment and shares settlement with verified webhooks. Migration 20261230000001_attempts.sql serializes purchases and slot allocation and fences absent attempts. Keep the migration during rollback.

Only sandbox candidate paintx-sandbox-299 updated from v1 to v2 then v3 and sandbox migration applied. Production paintx-licensing v15 untouched. No production migration or new live ZIP yet. Preserve the customer pending order. No change to previous release ZIP.

Node 24.22.3 / npm 11.19.1. tests/paintx/licensing.mjs updated for resume without creation. tests/paintx/checkout.mjs passed disposable PostgreSQL simulations including late buys, lost responses, payment races, rollback and slots. tests/paintx/checkout-browser.cjs runs extracted browser scenarios. Chromium sandbox passed upgrade in place, same-session resume, explicit cancellation, real sandbox test payment, combined restore and offline Lasso. Ten cycles passed. The test input pipe failed after cycle ten. Restarting that same profile and restoring separately passed offline Lasso. The dropped-buy plus failed-cancel case caught an inspect retry issue. v3 returns unresolved without clearance. Retest required.

Next run failures on rebuilt sandbox, verify 3/3 response, finish collision and lifecycle tests, regression suites, rollback and deployment checks before any production rollout. Build live only from isolated committed source. Verify extracted ZIP, controlled unpaid live checkout, ledger, manual checklist and checksum. No Gate 1 approval requested yet.
