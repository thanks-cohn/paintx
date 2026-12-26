# PaintX Unlimited licensing candidate

The sandbox candidate starts Free and pins the PaintX sandbox public root and the USD 599-cent one-time price. Verified installation-bound leases unlock the feature registry. Private Checkout requires both an explicitly admitted installation and the sandbox purchase switch. The switch was closed after the simulated purchase. Public admission and live licensing are disabled.

The licensing service is adapted from the deployed service and protocol archives in `keep-it-simple/reference/deployed-production`, with the installation state machine from `reference/client`. The SQL combines the archived base schema, grants, compatibility tables, and later mail and budget upgrades. It holds no imported customers or origin rows. The candidate does not use donor endpoints, roots or Stripe identifiers.

## Build and verify

Use Node 24 and the committed lockfile.

```sh
npm ci
node tests/paintx/entitlements.mjs
node tests/paintx/licensing.mjs
node tests/paintx/sandbox-webhook.mjs
node tools/extension.cjs
python3 tools/package.py
```

The package script produces `PaintX-licensing-candidate.zip` with fixed entry timestamps and prints its SHA-256. The old QA ZIP is preserved. The qualification webhook source is included for reproducibility.

## Deployment and release checks

- Review the migrations against the existing project catalog before applying them. Create a separate scoped login in the runtime group and bind its verified-TLS connection URL through Edge secrets. Confirm effective grants, TLS identity and transaction commit and rollback from Edge execution. Seed the origin row to the confirmed PaintX issuer, mode, account and product.
- Provision independent offline trust roots for sandbox and any future live environment. Pin only the approved public root in the candidate profile and keep the signing leaf and recovery encryption keys in Edge secrets. Use a closed allowlist for sandbox installations.
- Confirm the $5.99 one-time price and approved Checkout return URLs. Qualify the Resend sender and scheduled worker separately.
- Keep the existing Stripe destination and signing secret. The sandbox receiver validates raw signed deliveries and forwards supported events to the pinned settlement service when PAINTX_V2_SETTLEMENT is enabled. Verify signature rejection, reconciliation, retry, and rollback in the sandbox first.
- The offline acceptance matrix is incomplete. Exercise payment and dispute reconciliation, email and recovery, installed paid and expired flows, backup/restore, and Windows before considering publication.

Rollback closes new purchase admission while retaining the last compatible settlement, renewal and mail handlers. Preserve issued licenses, recovery material and queued work.

## Store submission comparison

The reference checkout is `thanks-cohn/redown-chrome-extension-store-submission` at `68b741772caf3305442333be495d3bbd1165fb05`. All 12 archived client files matched the corresponding submission sources byte for byte. Its client uses IndexedDB installation keys, signed RPC, locally verified leases, Web Locks around purchase and installation operations, and status observers. PaintX uses its own extension origin and installation database. Focus and visibility changes refresh membership, and a BroadcastChannel invalidates other open editors without transmitting a license key. The submission's background alarm remains a difference. PaintX currently refreshes while an editor is open. Recovery uses a masked field in the existing editor dialog. The package verifier compares extracted members with build inputs and checks for private material before replacing the candidate.

The submission contains the client. Backend evidence is in the separate deployed service snapshot, including Stripe reconciliation and Resend delivery, and the campaign SQL archives. The sandbox server entry point checks both the PaintX project and dedicated account. The scheduler SQL is active in the dedicated sandbox with Vault secret `paintx_v2_worker` matching the worker bearer token. Review the origin row before scheduling.

For a fresh sandbox signing hierarchy, use an offline POSIX machine and a new protected directory outside the repository. Run `node tools/paintx-trust.mjs NEW_PRIVATE_DIRECTORY SANDBOX_PRICE_ID` once. The initial signing certificate lasts one year. Keep offline-root.pk8 in offline custody. Bind only the Edge signing fields from edge-signing.json via a secure secret manager. Copy only the public sandbox-trust.json to src/js/unlimited/licensing/ after verifying the price ID against the approved one-time USD 599-cent product. Rebuild and run the tests. Do not regenerate an existing hierarchy to rotate a leaf.

## Sandbox qualification

The installed candidate was exercised in Chrome for Testing using two separate persistent profiles. One privately admitted profile purchased through Stripe-hosted sandbox Checkout with an official Stripe test card. Stripe acknowledged the completed-session event, settlement issued the license, and the mail worker recorded a successful send on its first attempt. The second admitted installation restored using the issued recovery code. Both profiles passed offline premium-tool checks. A fresh Chrome process also opened the editor offline with premium access.

The scoped Edge login passed role and privilege checks and committed and rolled back isolated nonce transactions with verified TLS. The two cron jobs use the project origin and Vault worker bearer. Worker authentication, signing secrets, escrow encryption material and runtime credentials stay outside the candidate. Real payment support, open admission and store publication remain disabled.
