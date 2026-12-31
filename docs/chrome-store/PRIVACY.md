# Chrome Web Store privacy practices

## Single purpose

DearPaint edits images locally in independent tabs. Optional licensing verifies access to additional editing tools.

## Permissions and remote code

The only host permission is https://baracrmlfizliuujmdez.supabase.co/* for production licensing. The extension sends signed purchase, cancellation, activation, refresh and recovery requests and verifies responses. It cannot restrict a host permission to a specific function path. No content scripts, browsing history, cookies, optional permissions or tabs permission are requested. Chrome opens the welcome page once and opens Stripe-hosted Checkout when the user initiates a purchase.

Remote code answer — No. The executable editor and service worker are packaged locally. Server responses are data, not downloaded code. The extension does not inject scripts into websites.

## User data categories

- Personally identifiable information — Yes. Purchaser email, unique installation public key or fingerprint, license and activation identifiers. Service providers receive network identifiers such as IP addresses during requests.
- Financial and payment information — Yes. Checkout attempts and cancellation status, purchase history, payment references, amount, eligibility and refund or dispute status. Card details are entered on Stripe’s site. The editor does not receive card numbers.
- Authentication information — Yes. Signed requests, license proofs and recovery code. The installation private key remains non-exportable on the device.
- Location — Disclose IP address as a network identifier under the dashboard’s location category. No GPS or location permission. No precise location feature.
- Health information, personal communications, web history, user activity tracking and website content — No collection for these purposes. The extension does not collect browsing behavior or read web pages. A transactional recovery email is sent to the purchaser. Local user-selected images, text, layer data, projects and exports stay on device and are not transmitted to licensing.

## Uses, transfers and retention

No advertising, sale of data, credit scoring, unrelated profiling or behavioral analytics. Data is used to fulfill the optional purchase, secure verification, prevent conflicting purchases and abuse, recover access and provide support. Supabase hosts licensing and order state. Stripe processes payment. Resend delivers recovery email. Cloudflare serves the welcome site. Encrypted email jobs have a 30-day delivery window. Other retention periods depend on record type and applicable obligations. See the published privacy policy for rights and contact details.

Complete the dashboard’s required Limited Use certifications only as an authorized publisher. Confirm there are no sales or transfers outside permitted purposes, uses outside the stated single purpose, or uses for creditworthiness or lending. Retain a monitored developer contact and current policy URL.
