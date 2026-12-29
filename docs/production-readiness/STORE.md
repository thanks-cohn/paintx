# DearPaint store and website handoff

The website maintainer should publish linked, stable HTTPS pages for privacy, terms and support at dearpaint.online before submission. The homepage currently says commercial release is coming soon. Keep that notice until sales approval. No website repository changes were authorized within this branch.

## Landing page and installation

Use the same public homepage for first installation and both Checkout returns. It needs no payment information, query string, session identifier or code. Suggested copy follows.

> Welcome to DearPaint. Pin the extension, then click its icon to open a new editor tab. Save your work before closing that tab. If you just left Checkout, return to DearPaint and check your license. Payments can take time to confirm. If you cancelled, you can keep editing for free or resume checkout. Only a verified payment activates DearPaint+.

Keep links and imagery independent of other projects. Serve the four images from the site itself where possible. Current requests include raw.githubusercontent.com and a Cloudflare Insights script. Review their processing and any consent requirements, and identify the website operator and privacy contact. Avoid analytics on the install/return page unless appropriately disclosed and authorized.

## Privacy policy content for owner review

- Local editor and installation data. Images, layers, text and exports are processed locally. Licensing does not upload artwork. Chrome stores preferences, a welcome marker, installation keys, recovery information and signed license state locally. Clearing extension data can remove local access. Save files and recovery information first.
- Network use. Initial installation opens the website once. Browsers send ordinary connection information including IP address and user agent. Free idle editing needs no license request. Checkout, status, recovery and refresh may send an installation public key, signed requests, identifiers, purchase information and recovery code to the production licensing service over HTTPS.
- Stripe hosts payment entry and processes payment, customer information, refunds and disputes. The editor does not collect card numbers. Supabase hosts order and event references, installation slots, entitlement status, recovery hashes and limited-duration encrypted recovery mail jobs. Resend receives the purchaser email and recovery message to deliver the license. The mail queue expires after 30 days. That period does not apply to entitlement records, provider records or backups.
- State purposes, recipients, retention by category, international processing, safeguards, user rights and a monitored request channel. Confirm actual provider logging, deletion, retention and legal obligations before publishing. Explain that license data is used for fulfillment, verification, fraud prevention, recovery and support. No advertising or sale of editor data was found in the extension.
- The Chrome Web Store privacy practices answers must match actual processing. Review personally identifiable information, financial/payment history and authentication information. Distinguish local files from transmitted data. Disclose automatic landing-page navigation and external Stripe Checkout prominently. Use the published privacy URL in the dashboard and affirm Limited Use only after owner review.

## Terms and support content for owner review

Describe free local editing, exports and both skins. DearPaint+ is an optional USD 2.99 one-time lifetime purchase with up to three installation slots. No subscription or annual fee. Signed offline verification lasts up to 72 hours from issuance and normally refreshes after 24 hours. A refresh requirement does not end ownership. Explain payment confirmation, disputes, refunds, recovery, installation limits and consumer rights. Confirm seller identity, jurisdiction, taxes, cancellation/refund terms and support address before publication.

Provide instructions for Restore purchase using the private recovery code in the extension, lost mail, delayed payment, unavailable slots and offline refresh. Never request a recovery code, private key, card details or artwork in a public support ticket. Provide an accessible monitored contact for private support and deletion requests. The outbound sender is not proof of a monitored inbox.

## Store review

- Single purpose is local image editing with optional premium tools. No content scripts, optional permissions, tabs permission or broad site access. The exact production Supabase host is needed for cross-origin licensing requests. Opening the homepage and Stripe-hosted checkout tabs needs no website host access.
- MV3 packages local executable code. The build audit checks exact CSP, host permission, dynamic evaluation, remote worker imports and WebAssembly patterns. Retain required MIT, font and dependency notices. AlertifyJS 1.14.0 declares GPL 3. Resolve corresponding-source and distribution obligations or establish other licensing rights before distribution.
- Provide accurate screenshots, a paid-feature disclosure, support and privacy URLs, and a secure reviewer access plan. Never expose production keys, use a payment redirect as evidence, or open sales to make review possible. This is an engineering audit, not store approval.
