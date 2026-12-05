# Santa HQ for iPhone

## Approved web baseline

The feature-complete web baseline is production commit `5a82a17a878f2f4e9e004746fb2875ec470b7e99` (December 5, 2026), deployed as Cloudflare Worker version `683f4202`. It includes the six Tradition Planners and the final quantity and completion wording. The physical iPhone Home Screen upgrade, VoiceOver with offline sync, and locked privacy checks passed on the protected preview. Production smoke checks verified the released assets and denial of unauthenticated access to family state and private Memory Book media.

The preceding rollback target is Worker version `1b460f34` from commit `95d2f358f5ed3cadcdcebcc7542bab07bfc57216`. Roll back Worker traffic through Cloudflare Deployments while retaining existing D1 and R2 data. Native development stays on this branch.

## Release sequence

1. Compile the unsigned simulator app from the isolated iOS branch. The macOS job is gated by the repository Actions variable `SANTA_HQ_IOS_CI=enabled`. Enable it only after verifying included macOS capacity and blocking paid usage. A subsequent branch push that touches native code or the workflow triggers the build. Review the Cloudflare preview settings separately and keep native testing on fictional D1/R2 data.
2. Connect the full bundled interface to a protected Cloudflare test environment with separate D1, R2 and fictional accounts. Then validate the authentication and sync contract below. Keep the production website and its service worker independent of the native package.
3. Register the final bundle identifier and app record, sign a Release archive and upload through App Store Connect. `com.santahq.families` is provisional. Restrict the first TestFlight group to authorized App Store Connect users and use fictional data. Wider external TestFlight distribution has a separate Apple beta review path.
4. Clear the public distribution gates, validate the complete build on a physical iPhone and prepare App Review. Do not submit a printable-hunt shell as the full Santa HQ app.

## Native compatibility

| Area | Current behavior and implementation gate |
| --- | --- |
| Packaging | Capacitor bundles a tested subset of web assets. Xcode project uses Swift Package Manager and targets iPhone. The first native interaction is AirPrint for local printable hunts. Confirm actual page breaks and cancel handling on iPhone. |
| Authentication and PIN | The Worker uses same-origin Secure, HttpOnly cookies and validates mutation origins. Design and test a first-party native transport with explicit request validation and revocation. Keep browser CSRF checks intact. Keep native session credentials in iOS Keychain or a platform-managed cookie store, never JavaScript-readable persistence. Preserve family membership, child-session limits and server-side surprise locks. Lock private content when Kids View opens, after timeout, on logout and before showing it again after backgrounding. Cover app-switcher snapshots and multiple devices. |
| Camera and uploads | Preserve camera and photo selection, compression, EXIF/GPS removal and competition privacy. Use system photo selection for explicitly chosen images. Validate rear camera, HEIC, cancellation, weak cellular, resumable drafts, idempotent retries and multi-clue scoring. Confirm permission copy and choose the smallest permission set. |
| Microphone and Kids View | Audit WebKit recording on device, interruptions and denial. Keep child letters, media and replies scoped and preserve adult authorization. Enable voice uploads for a public build only after the consent and retention requirements are resolved. |
| Offline | The web service worker and Home Screen browser stores are separate from the native install. Bundle public art. Build native offline draft storage around explicit family scope, durable upload IDs, acknowledged writes and private conflict review. Never silently purge existing web drafts or copy protected caches. Test switching users, logout and reinstall. |
| Deep links | Use verified Universal Links for explicitly supported family invite and hunt routes once a first-party associated-domain file is authorized. Keep relatives' gift links, old Home Screen shortcuts and browser fallback working. Audit existing fragment routing and validate IDs before opening views. Do not log invitation secrets. |
| External trackers | Preserve adult confirmation and hand off to the system browser only on explicit selection. Use only the existing official NORAD and Google allowlist, send no family data, and restore the map and tracking state on return. |
| Native value | Deliver working native capture, reliable offline play and uploads, verified link handling and system print/share integration around the full Santa HQ experience. Review with Apple guideline 4.2 in mind. |

On a physical iPhone, test account resumption, PIN relock and browser Back, photo picker return, rear camera, denied permissions, interrupted upload and retry, child voice permission, family switching, tracker handoff, shared links, airplane-mode use, print preview and readable text at large accessibility sizes. Verify against fictional D1/R2 data before real account access.

## TestFlight acceptance

The simulator build is a compile check for the current offline printable-hunt prototype. The first internal TestFlight build should include the full approved web experience. Use the protected staging backend and a fictional household to verify sign-in and device restart, server-enforced PIN relock, shared links, photo picking and capture, microphone consent and interruptions, and retrying an interrupted upload. Confirm that a signed-out or child session cannot open grown-up records or media. On device, also validate app switching, VoiceOver, offline state, and native printing.

Track the first signed archive separately from public submission. Create the App Store Connect app record only after the account holder confirms the seller and bundle identifier. Verify the SDK used by the archive against Apple's current upload requirement. Use an internal group for the first build. An external group requires TestFlight review and review credentials.

## Public distribution gates

- **Account deletion.** Add an authenticated, in-app initiation route. Define separate member departure and owner deletion, with verified reauthentication, ownership handling, session revocation and D1/R2 cleanup. Document retention and privacy request handling. Rehearse with fictional family, media, competitions and family invitations.
- **User content.** Audit comments, shared photos, team profiles, mail and replies against App Review guideline 1.2. Existing organizer removal does not constitute a complete moderation workflow. Before enabling shared content publicly, verify preventive filtering, accessible reporting, blocking, operator response, removal and published support contact.
- **Children.** Decide App Store category after review of the actual mixed audience and child-directed play. Choosing a general category does not determine COPPA applicability. Verify US COPPA obligations with privacy counsel before public distribution, including notice and verifiable parental consent where required, parent access/deletion, data minimization, retention and vendor handling. A Surprises PIN or simple adult confirmation is not verifiable parental consent. Start public availability in the US only if supported by the compliance review. Assess applicable state privacy laws and jurisdiction-specific obligations before expanding.
- **Privacy labels and SDK declarations.** Reconcile the archive and live backend with the disclosure draft. Check Apple privacy manifests, required-reason APIs, applicable SDK manifests/signatures, URLs loaded in the web view and all analytics or event-provider data. Review Apple's current age-rating questionnaire for actual UGC, messaging, web access and parental controls. Do not guess an age rating or assert tracking status before verification.
- **Rights.** Inventory provenance and distribution rights for app icon, seasonal illustration, font files, hunt clue art, recognizable third-party characters, music/voice, local event photos and customer uploads. Existing website use alone does not establish iOS redistribution rights. Use organizer links or approved fallbacks when rights are unclear.
- **Reviewer access.** Provide a fictional pre-populated family, working reviewer credentials and Surprises PIN through App Store Connect's review notes. Include Kids View, photo sharing, report/block, account deletion, competition access and seasonal tracker instructions. Keep review servers available and exclude actual family data.

## Store materials

**Name:** Santa HQ

**Subtitle draft:** A family Christmas companion

**Description draft:** Plan Christmas together with Santa HQ. Find family activities, save traditions and see what is happening nearby. Organize gifts and shopping with a PIN-protected spot for surprises. Take a Christmas lights hunt, collect illustrated stickers and share photos with your competition. Visit the North Pole for playful activities and Santa HQ’s illustrated, simulated Santa journey.

**Icon and launch:** The Xcode image catalogs use the existing Santa HQ icon and peppermint wordmark on warm ivory. The 1024-pixel icon is derived from the existing 512-pixel source. Replace with higher-resolution source art if available before final submission.

**Screenshots:** Capture the actual candidate with fictional data on a supported Dynamic Island iPhone. Use the current Media Manager specifications for the chosen simulator/device. The accepted large iPhone set includes 1320 × 2868 portrait images. Plan five frames: village Home, Plans/Discover, Lights & Hunts, Secret Workshop, Kids View/Santa Tracker. Use opaque PNGs or JPEGs. Publish iPad screenshots only when supporting that device family.

**Support page draft:** “Need help with Santa HQ? Contact [monitored support address] for help signing in, family access, Lights & Hunts, or a privacy request. Never include your password, PIN, or children’s photos in a support message.” Publish an HTTPS page with the final contact. Assign responsibility for moderation and privacy requests before submission.

**Privacy policy draft for review, publication pending:** “Santa HQ uses account and family information to sign you in and provide the experiences you choose. Depending on your use, this can include family and child profiles, plans and gifts, an optional ZIP code, competition progress and content you choose to upload, such as photos, drawings and recordings. Family information is scoped to authorized family members, and some information is further restricted to a verified adult or an unlocked Surprises session. Competition and gift sharing use their respective permissions. External trackers open only when you choose to visit them. Contact [privacy address] to exercise privacy rights, review child information or request deletion.” Add controller identity and contact, verified categories, purposes, recipients/processors, retention, security and transfer disclosures, consent flows, reporting and deletion steps, and effective date after the deployment and vendor audit. Confirm ZIP and event-provider data paths and the handling of images and recordings before publishing.

## Official references

- [Apple upload SDK requirements](https://developer.apple.com/news/upcoming-requirements/)
- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [Apple privacy manifests](https://developer.apple.com/documentation/bundleresources/privacy_manifest_files)
- [App Store screenshots](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- [TestFlight](https://developer.apple.com/testflight/)
- [FTC COPPA guidance](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions)
- [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage)
