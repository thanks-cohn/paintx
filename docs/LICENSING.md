# PaintX Unlimited licensing candidate

This offline candidate starts Free. The packaged profile has no trust root. The client will only unlock registry operations after verifying a PaintX lease against a pinned root, a certified signer, and the local nonexportable installation key. The server entry point keeps new purchases and public admission closed. The Unlock, Manage and Restore controls are present for offline review.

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

## Deployment gates

- Review the migrations against the existing project catalog before applying them. Create a separate scoped login in the runtime group and bind its verified-TLS connection URL through Edge secrets. Confirm effective grants, TLS identity and transaction commit and rollback from Edge execution. Seed the origin row to the confirmed PaintX issuer, mode, account and product.
- Provision independent offline trust roots for sandbox and any future live environment. Pin only the approved public root in the candidate profile and keep the signing leaf and recovery encryption keys in Edge secrets. Use a closed allowlist for sandbox installations.
- Confirm the $5.99 one-time price and approved Checkout return URLs. Qualify the Resend sender and scheduled worker separately.
- Keep the existing Stripe destination and signing secret. The deployed qualification receiver currently only acknowledges valid events. A separately reviewed deployment must route its verified deliveries into the settlement service before any checkout is opened. Verify signature rejection, reconciliation, retry, and rollback in the sandbox first.
- The offline acceptance matrix is incomplete. Exercise payment and dispute reconciliation, email and recovery, installed paid and expired flows, backup/restore, and Windows before considering publication.

Rollback closes new purchase admission while retaining the last compatible settlement, renewal and mail handlers. Preserve issued licenses, recovery material and queued work.

## Store submission comparison

The reference checkout is `thanks-cohn/redown-chrome-extension-store-submission` at `68b741772caf3305442333be495d3bbd1165fb05`. All 12 archived client files matched the corresponding submission sources byte for byte. Its client uses IndexedDB installation keys, signed RPC, locally verified leases, Web Locks around purchase and installation operations, and status observers. PaintX uses its own extension origin and installation database. Focus and visibility changes refresh membership, and a BroadcastChannel invalidates other open editors without transmitting a license key. The submission's background alarm remains a difference. PaintX currently refreshes while an editor is open. Recovery uses a masked field in the existing editor dialog. The package verifier compares extracted members with build inputs and checks for private material before replacing the candidate.

The submission contains the client. Backend evidence is in the separate deployed service snapshot, including Stripe reconciliation and Resend delivery, and the campaign SQL archives. The sandbox server entry point checks both the PaintX project and dedicated account. The scheduler SQL is staged for a future approved deployment with Vault secret `paintx_v2_worker` matching the worker bearer token. Review the origin row before scheduling.

For a fresh sandbox signing hierarchy, use an offline POSIX machine and a new protected directory outside the repository. Run `node tools/paintx-trust.mjs NEW_PRIVATE_DIRECTORY SANDBOX_PRICE_ID` once. The initial signing certificate lasts one year. Keep offline-root.pk8 in offline custody. Bind only the Edge signing fields from edge-signing.json via a secure secret manager. Copy only the public sandbox-trust.json to src/js/unlimited/licensing/ after verifying the price ID against the approved one-time USD 599-cent product. Rebuild and run the tests. Do not regenerate an existing hierarchy to rotate a leaf.
