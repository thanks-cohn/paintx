# DearPaint submission checklist

1. Use Final-Branch-Submission in thanks-cohn/paintx. See [Gate 2](../semi-finals/GATE-2.md). Verify DearPaint-Chrome-Web-Store.zip with its SHA-256 sidecar. Use only that ZIP for the package. Keep the materials archive separate.
2. Deploy thanks-cohn/dearpaint-website main at 550bca3644997cb45125bbbe252a26e33f3376d4 to the existing dearpaint-site Worker. Check the homepage, support, terms and privacy over HTTPS. Confirm /for-reviewers includes “Cancel checkout and restore”, sends noindex and has no inbound navigation links.
3. In the publisher account verify contact email, two-step verification and applicable trader disclosures. For an existing item confirm 0.3.0 exceeds the last uploaded version. Do not change the manifest or repackage this approved build silently.
4. When authorized, upload the extension alone. Enter LISTING.md copy, screenshots, tiles and URLs. Select free with in-app purchases. Check distribution regions. Enter PRIVACY.md answers and publisher certifications. Put REVIEWER.md instructions and a dedicated working review credential only in the private Test instructions field. Exclude the publisher note.
5. Preview the listing and check dashboard warnings. Submit for review only on owner instruction. No submission or publication was performed here.

## Rebuild from the approved source

In a clean checkout of e7c9378fe5120b709fdaca01a31bf3371e43ad2f with Node 24.22.3 and npm 11.19.1 run

```sh
npm ci
npm run lint
DEARPAINT_RELEASE=live node tools/extension.cjs
DEARPAINT_RELEASE=live python3 tools/package.py
cp DearPaint-production.zip DearPaint-Chrome-Web-Store.zip
unzip -tq DearPaint-Chrome-Web-Store.zip
echo '34f4a52ca6acff767d67ce9d17fba90d69256899c24952dda2f4a48e2d0e1ccb  DearPaint-Chrome-Web-Store.zip' | sha256sum -c -
```
