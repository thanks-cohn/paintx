# PaintX — Browser Services and Modular Workflows
**Date:** 2026-12-25
**Status:** Future-feature addendum; documentation only, not authorization to implement now.
**Target:** paintx-release, following commercial licensing qualification.

## 1. Sequencing and scope
Complete the existing licensing/paywall work order in thanks-cohn/keep-it-simple first. Preserve the verified paintx-premium baseline and existing free editing functionality. Do not expand the current Stripe, Supabase, Resend or entitlement task to implement this addendum. Keep real purchases and public admission disabled until separately approved. The future browser-services phase requires its own implementation authorization and acceptance review. No new provider writes or permissions are authorized by this document.

## 2. Product objective
PaintX should be useful throughout the browser, even without opening its editor. Replace common screenshot, crop, clipboard and image-import utilities with fast, local-first actions, while offering optional advanced editing workflows. Avoid requiring users to adopt ReDown, Frames or nuOS.

## 3. Modular architecture
Separate acquisition (visible-tab capture, rectangular region capture, existing image acquisition, clipboard import), transformations (crop, optional resize/conversion, editor), destinations (clipboard, local file, editor), workflow routing, entitlement enforcement and interface adapters (context menus, toolbar, shortcuts, settings). Define reusable typed JS/TS contracts; do not duplicate capture logic for each destination. Validate compatibility and permissions before execution. Keep image processing local by default. A workflow is a named configuration of trigger, acquisition, optional transformations, destination, enabled state and context-menu visibility. Use stable IDs and versioned preferences. Multiple workflows may use the same acquisition with different destinations.

## 4. Default experience and customization
Proposed balanced defaults:
| Action | Destination |
| --- | --- |
| Crop region | Save locally |
| Capture visible page | Open in PaintX |
| Acquire existing image | Open in PaintX |
| Import clipboard | Open in PaintX |

Allow users to override compatible destinations, choose Ask every time, create named workflows, enable/disable and reorder menu entries, restore defaults and retain preferences across upgrades. Offer balanced, productivity and creative presets as configuration rather than separate builds. Productivity may favor clipboard and local output; creative may favor editor output. Preset selection must not silently destroy custom workflows. Release defaults may evolve with audience needs without overriding existing user choices. Keep menus concise; optional alternative destinations can be exposed in submenus.

## 5. Browser actions
- Right-click an image: Send to PaintX.
- Right-click supported page: Crop region, Capture visible page.
- Crop to clipboard: drag rectangle, release, copy captured pixels; no editor, new tab, temporary download or cloud transfer.
- Crop to local: capture and save selected pixels without opening editor.
- Crop to PaintX: open selected pixels in editor.
- Screenshot to clipboard/local/editor: route visible-page capture to chosen destination.
- Clipboard import into editor and copy edited image/selection from editor.
- Local export and editable project saving remain available without purchase.
- Optional quick resize/conversion may be considered separately; not a launch requirement.
- Support cancel, Escape, clear feedback, error recovery and high-DPI/zoom coordinate accuracy.

## 6. Independent keyboard shortcuts
Users should be able to bind separate shortcuts to complete workflows, not just tools. Example: crop region to editor, crop region to clipboard, screenshot to local, screenshot to editor. Each is independent of the default destination for its acquisition action. Provide named workflow management, assignment guidance, conflict detection and unassigned state. Chrome Commands API requires manifest-declared commands and limits suggested default shortcuts to four; do not promise arbitrary dynamic or unlimited browser-wide shortcuts. Investigate predeclared assignable command slots mapped to workflow IDs and native chrome://extensions/shortcuts configuration. Do not claim extension settings can directly rebind native commands. Optional in-page shortcuts require separate compatibility/permission review. Never intercept normal browser or accessibility shortcuts unnecessarily.

## 7. Commercial boundary
Proposed free tier: browser acquisition, crop, screenshot, clipboard, local output, custom workflow configuration and shortcut routing. Existing advanced editing remains subject to the verified Unlimited entitlement architecture ($5.99 one-time current target). Direct cloud export of editor output is a proposed future Unlimited feature. Use the central feature registry and fail-closed entitlement checks at execution boundaries; no development bypass in release. Preserve free workflows when offline or when a license expires. Do not add new purchase SKUs or change price without approval.

## 8. ReDown separation — explicit product decision
ReDown is acquisition-first and immediacy-oriented. PaintX is manipulation-first, with useful local browser utilities. Do NOT offer direct screenshot-to-cloud, crop-to-cloud, acquisition-to-cloud or other browser-triggered cloud upload workflows in PaintX. Reserve direct acquisition-to-cloud for ReDown. Cloud is NOT a destination in the browser workflow router or its shortcut/preset configuration. PaintX cloud export may be initiated explicitly from within its editor, after importing or editing an image; do not artificially require pixel modifications. Potential editor destinations include Google Drive, Dropbox and OneDrive, subject to provider feasibility and authorization. Shared provider adapters/auth infrastructure may be considered later, but no mandatory shared login or ecosystem dependency. Cloud export is deferred and is not a licensing or launch prerequisite.

## 9. Security, privacy and reliability
Review minimum Chrome MV3 permissions, activeTab/user gesture requirements, restricted pages, image URL access and cross-origin limitations, clipboard permissions, service worker lifecycle and memory limits. Avoid broad host permissions unless justified. No silent uploads, telemetry of image contents or persistent temporary captures by default. Validate inputs and bound capture sizes. Handle inaccessible pages, unsupported images, failed clipboard writes, canceled downloads and editor launch failures without losing work. For future editor cloud export, require explicit sign-in and destination selection, least-privilege OAuth, secure token custody, revocation/disconnect, clear upload status and failure recovery. Assess recurring costs and provider terms before promising lifetime cloud access.

## 10. Acceptance criteria for a separately authorized future phase
- Current free and premium editing regression suites remain green; no changes to existing licensing contract without review.
- Each supported acquisition/destination combination works independently; default and custom routing persist after restart and update.
- Crop-to-clipboard/local never opens editor or transfers data to cloud.
- Independent shortcut slots dispatch correct workflows; collisions and unavailable shortcuts are handled.
- Context menu and keyboard routes share the same services and permission/entitlement checks.
- Correct pixels at different zoom/device pixel ratios; cancellation and errors leave no stuck overlay.
- Verify real installed Chrome extension, restricted pages, clipboard paste into external applications, local download and editor handoff; document platform gaps.
- No direct acquisition-to-cloud path, including through presets, shortcut configuration or internal dispatch.
- Future cloud export requires editor context, explicit user action, authenticated provider and valid entitlement; test failure/revocation and preserve local export.
- Review usability, startup/performance, permissions and privacy disclosures before publication.

## 11. Delivery order
1. Finish current commercial licensing and sandbox qualification.
2. Review browser-services architecture and authorize separate implementation.
3. Implement local acquisition, destinations, routing, settings and shortcuts.
4. Qualify and polish browser/editor integration before public release.
5. Consider editor-only premium cloud export as a separate increment after provider/security review.

This addendum records product direction, not existing functionality. Exact shortcut slot count, menu labels, provider selection and implementation contracts remain engineering decisions to validate. No public launch, production deployment or unrelated ecosystem integration is authorized.
