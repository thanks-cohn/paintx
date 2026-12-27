# DearPaint private Stripe test

Source commit `d4642aba3a64adced41fc6337c0579a6a1f784aa` on stripe-test, starting at 63d8890. Private Linux Chromium QA passed. Windows owner acceptance and commercial qualification remain open.

## Windows owner test

1. Download PaintX-licensing-candidate.zip and its SHA-256 sidecar from stripe-test. Run `Get-FileHash .\PaintX-licensing-candidate.zip -Algorithm SHA256` in PowerShell. Expect `e9e0fc5116a576c05436c44bdf2c097c1d467fea89b8c38fc5bd7c3b29b903cf`.
2. Save work first. If already installed, record the existing installation ID privately, close editor tabs, extract into the same extension directory with manifest.json at its root and click Reload at chrome://extensions in the same Chrome profile. Do not remove the extension or clear its storage. For first install enable Developer mode, choose Load unpacked and select the extracted folder.
3. Choose **Restore purchase → Advanced support → Show installation ID → Copy**. Verify the ID after updating. Send only this identifier through a private operator handoff with an explicitly approved 15-minute UTC test window. Never send a recovery code, credentials, screenshot of the ID or profile data. A changed ID needs its own approval.
4. Wait for operator confirmation. Click **DearPaint+ $5.99** once. Confirm checkout.stripe.com, test mode, the PaintX Unlimited product and USD 5.99 one time. Stop if any differs. Use only 4242 4242 4242 4242, future expiry, valid-format CVC and the approved sandbox email. To try both skins close the unpaid tab, switch skins and choose Resume checkout. Pay only once.
5. Check license after settlement. Keep unsaved work open and launch a new editor tab to use Lasso. Confirm receipt in the approved inbox without sharing the code. Report completion privately for immediate cleanup. A second installation requires separate approval.

## Operator controls

The initial health check confirmed sandbox mode, privatePurchases false, publicAdmission false and zero unexpired admissions. The service checks the fingerprint before quote. This explains the observed denial without inferring a specific owner's past expiry. The UI now explains the private handoff for sandbox buy denials. Existing signed quote, buy, session creation, locking and entitlement logic are unchanged.

For an approved owner window use the existing authenticated operator in the paintx project paintx-licensing-format. Verify sandbox identity, product, price, health and zero other active admissions first. Use the [SQL editor](https://supabase.com/dashboard/project/symmutvipaafyreltxuq/sql) or scoped operator connection. Bind the private fingerprint as $1 and the agreed UTC cutoff as $2 using a parameterized client. Never commit values. Use a fresh row only, inspect conflicts separately.

```sql
insert into licensing.admission(fp,until_at)
values ($1,least($2::timestamptz,now()+interval '15 minutes'))
returning until_at;
```

Schedule cleanup before opening. Set only PAINTX_V2_PRIVATE_CHECKOUT to true in [Edge secrets](https://supabase.com/dashboard/project/symmutvipaafyreltxuq/functions/secrets) during the attended window. Verify authenticated paintx-licensing/health reports sandbox mode, privatePurchases true and publicAdmission false. Reclose immediately after Checkout creation or resume testing, and always by cutoff. Set the switch false even on error. After activation or at cutoff delete only the temporary row with `delete from licensing.admission where fp=$1 and until_at=$2` using the returned deadline. Verify health and zero active admissions. Do not remove licenses. Admission expiry does not cancel an already issued Stripe session. Leave closed if attendance or cleanup cannot be guaranteed.

## Evidence from the rebuilt ZIP

| Check | Result |
|---|---|
| Build | Node 24.22.3 and npm 11.19.1. npm ci, lint, two extension builds and package.py passed. Webpack size/performance warnings remain. Both builds produced the hash above. All 120 paths and bytes matched build and extraction. Manifest identical to finishing-touch including permissions, hosts and CSP. Packaging checks passed. No test harness or secrets bundled. |
| Mascots | Seven PNGs matched originals byte for byte. Retained inherited transparent trim, bounded 512-pixel intermediate, high-density Screen Glow and one-bit Floppy Days within 60×82 CSS pixels. Reviewed all seven in both skins. The wide paired artwork is shorter to preserve aspect. No derived replacements needed. Synthetic transparent, empty, corrupt, alpha and rapid-switch tests passed. |
| Free installed | skins.cjs, closed-checkout.cjs, extension.cjs, controls, layers and clipboard passed. Four layouts down to 533×400, unsaved drawing equality, persistence, keyboard, import/export, offline failure and closed admission passed. |
| Licensing | Entitlements, licensing, sandbox-webhook and license-mail passed. Controlled signed zero/disputed transitions, expired leases, price mismatch, wrong installation and tampering tested. No real refund, dispute or long-duration expiry test. |
| Private QA | Verified project, signing trust, scoped health, expected Stripe sandbox account and active one-time price. Two isolated QA profiles admitted for at most 15 minutes. First concurrency harness read the notice too early and stopped with zero orders. Rerun waited for the actual busy notice. One direct Screen Glow click, concurrent tab blocked, no purchase modal. Closed hosted tab before payment, resumed from Floppy Days with identical test session. No Stripe cancel-return navigation tested. |
| Settlement | Stripe API confirmed one expected price item, quantity one, USD 599 cents and live mode false. Completed that session in a separate sandbox browser using Stripe test details. One order paid, signed webhook done with eligible outcome, license issued, two active installations after recovery. Worker marked sent on first attempt. No mailbox connector available to confirm inbox delivery. |
| Paid installed | New offline editor tab selected Lasso with original tab still open. Second isolated profile restored from the first profile's revealed code. Offline restart passed. Unlimited, composite including free reopen, and retouch passed. Fresh preset storage avoided the historical duplicate-name assertion. No owner data cleared. |
| Cleanup | Private Checkout closed before payment. Both temporary admissions removed after verification. Final authenticated health showed sandbox, privatePurchases false, publicAdmission false and zero active admissions. No live operation, publication or changes to other branches. |

Windows Chrome, owner transaction, inbox receipt and native Windows scaling remain unverified. Linux Chromium used simulated display densities. Screenshots show the editor only to protect hosted session details.

[Screen Glow](screen.png) · [Floppy Days](floppy.png) · [Narrow](narrow.png) · [Restore](license.png) · [Denied](denied.png) · [Direct entry](screen-entry.png) · [Resume](floppy-entry.png) · [Paid](paid.png) · [Editor results](editor-results.txt)

[100%](mascots-100.png) · [125%](mascots-125.png) · [150%](mascots-150.png)
