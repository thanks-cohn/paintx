# Historical distribution options for the unchanged editor

The following review applies to the original build through bdd1ebf. The owner subsequently authorized the [local notification adapter](NOTIFICATIONS.md). The old dependency is absent from the new production archive.

This is an engineering review for the owner. No license election, legal clearance, source publication or replacement is implied.

## Findings

[Upstream MIT notice](../../MIT-LICENSE.txt) and [package metadata](../../package.json) permit commercial redistribution, modification and sublicensing of the MIT-covered code. Keep the copyright and permission notice with all copies. MIT permits inclusion in a GPLv3 work. The upstream MIT notice remains applicable to its code. It does not override separately licensed components.

The [locked dependency](../../package-lock.json) is [AlertifyJS 1.14.0](https://registry.npmjs.org/alertifyjs/1.14.0). Its package declares GPL 3 and carries the full GPLv3 text. The [publisher](https://alertifyjs.com/) also specifies GPLv3. The extension directly imports the library from 67 JavaScript modules and includes its CSS. Webpack combines it with editor code. Treat the extension as a combined work for planning unless counsel determines otherwise. The ZIP carries MIT-LICENSE.txt, font notices, the AlertifyJS header in a bundle notice and GPLv3 in NOTICES.txt. Those files alone do not provide corresponding source.

## Options requiring an owner decision

1. Keep the exact build and arrange separate rights. Ask the [maintainer](https://github.com/MohammadYounes/AlertifyJS) whether the necessary rights holders can grant written permission covering the exact JavaScript and CSS, bundling, modification, minification, paid use and redistribution through Chrome Web Store and direct downloads. Confirm coverage of contributions and any attribution, fee, duration and update conditions. No such grant was found or assumed. This route best preserves a closed-source client if available.
2. Keep 1.14.0 and distribute a GPLv3-compatible extension. Confirm rights in original contributions, fonts, artwork and all bundled libraries. Preserve notices, mark changes and dates, supply the GPL and allow recipients to modify and redistribute the combined client without extra restrictions. For downloads, offer equivalent access at no extra charge to the matching preferred source including required dependency sources, build scripts and installation materials. For a separate source server provide clear directions alongside each binary and maintain access for the required period. A private repository unavailable to recipients is insufficient. Review installation information obligations where applicable. Do not publish secrets, payment data or private signing keys. A separate hosted API is not automatically subject to source disclosure solely because the client calls it. Review any shared client modules and actual coupling. A USD 2.99 one-time purchase is allowed, but recipients can redistribute or change their client. Existing paid entitlements do not need to change.
3. Keep the current implementation internal pending clearance. No external distribution. A separate library change would require express approval and full regression testing. The [older 1.7.1 archive](https://registry.npmjs.org/alertifyjs/1.7.1) ships MIT terms. That does not license 1.14.0 or make a downgrade an equivalent or security-reviewed solution. No downgrade was made.

Review [GPLv3](https://www.gnu.org/licenses/gpl-3.0.html) sections 1, 2, 4–6 and 10, and [Chrome Web Store terms](https://developer.chrome.com/docs/webstore/program-policies/terms) sections 5.1, 5.2 and 5.4 with counsel. Confirm rights for Google and users, store terms, source delivery and the EULA before distribution. Check earlier external deliveries separately. A later dependency change cannot retroactively clear an earlier release.

## Preservation

The experimental notification replacement is saved only in a local Git stash. It is absent from the working tree, commits and retained test build. AlertifyJS provides message, success, error and warning notifications here. The editor's existing confirmation and unsaved-work prompts remain intact. No changes to the editor, styling, dependency versions, tools, artwork, skins or user workflows are required to evaluate options 1 and 2.
