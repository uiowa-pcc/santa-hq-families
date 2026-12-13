# Santa HQ release handoff

## December 13, 2026 production release

The final app-wide simplicity initiative is complete. Kaitlyn approved the consolidated preview and authorized production promotion after verification. GitHub main and the live application are on `4ed5f35618926c05b019b716a90f9a7d52c57ff3`. The production service worker, homepage, Home, account and Tradition Planner scripts matched the approved files. The live worksheet, Smart Import and calendar UI scripts also matched their preserved release versions.

- Gift Board keeps one visible entry path. Add Gift focuses the name or link field, and scan or paste and detailed photo entry take one tap. Detailed entry carries over the current input and recipient. Compare retains its Add Gift and budgets controls.
- Home and onboarding surface the next action and required fields first. Shopping quick entry comes before optional photo actions. Tradition Planners surface Today or Next before progress, and Settings groups less-used avatar, backup and recovery controls. The approved artwork and child-facing experiences remain in place.
- The build, Worker unit suite, scan parser, calendar feed, connected mobile-browser import retry and calendar access/revocation tests passed. The revised pathways passed at 320 and 375 CSS pixels. Keyboard focus and targeted axe rules for accessible names, labels, ARIA values and nesting passed on the revised Gift Board actions. The connected hunt regression generated and verified illustrated Letter PDFs in color and ink-friendly modes for selections from 1 to 125 clues, including a combined-category check.
- This release had no Worker source, migration, data, media or binding changes. Rollback target is Worker `81bed1bf` / `d6c365f5e5998d28454aa77b80f75d6924d8a254`. Preserve the existing calendar table and family records for a code-only rollback. The earlier user-reported paper and Skylight passes remain on record. This release used simulated mobile viewports and did not repeat physical iPhone or provider-specific tests.
- The [final interaction audit](https://github.com/uiowa-pcc/santa-hq-families/blob/simplicity-final-review/ux-review/FINAL-SIMPLICITY-AUDIT.md) documents the approved changes and tap counts. Earlier notes below are historical and their pending release references are superseded by this entry.

## Earlier release notes

## Current production

Production main is `d6c365f5e5998d28454aa77b80f75d6924d8a254`. Cloudflare Worker `81bed1bf` is Ready and serves 100% of production traffic. The live home page, Plans script, service worker, calendar UI, OCR script and language model, and original worksheet script matched their release assets.

| Track | Recorded production release |
|---|---|
| Illustrated worksheet and Share PDF | Released previously and preserved through these promotions. Kaitlyn reported PASS for the printed scavenger hunt. This supersedes the earlier pending paper-check entry. |
| Christmas Plans navigation | `7e4144fbce1be4608483598b926bb87d594b7efb`, Worker `4f1626d9`. Verified the live Plans bundle and service worker. Kaitlyn reported PASS for navigation and Christmas Memories privacy. |
| Smart photo import | `1625c0b54ed101eafdbc9588fe12251d4d85ae1a`, Worker `83f1903f`. Kaitlyn reported PASS. The separate Worker candidate passed real browser tests for printed shopping OCR, draft recovery, partial interruption and stable IDs after a simulated cloud failure. No schema or binding change in this release. |
| Personal calendars | `d6c365f5e5998d28454aa77b80f75d6924d8a254`, Worker `81bed1bf`. Kaitlyn reported PASS for personal calendar and Skylight. Calendar-only changes were tested on the Smart Import baseline with a connected local Worker. The feed stays grown-up controlled and revocable. Apple Calendar, Google Calendar and Outlook have no individually recorded provider pass. |

All five user-reported passes were accepted for these releases. No further user test is required for the release completed here. Earlier preview tracks remain historical references. Do not promote the older combined review branch over production because it predates the live worksheet.

## Migration and rollback

- Confirmed the existing production D1 binding and obtained a pre-migration Time Travel bookmark around 03:45 UTC on December 13. The bookmark is available in the Cloudflare session and is omitted from the public repository.
- Executed only the idempotent CREATE TABLE statement from `0013_calendar_links.sql` through D1 Console and verified its schema. The console application did not add a Wrangler migration-ledger entry. No existing records, database bindings, media bindings, or permissions were changed.
- Calendar rollback target is Worker `83f1903f` / commit `1625c0b`. Smart Import rollback target is Worker `4f1626d9` / commit `7e4144f`. For a code-only rollback, leave the additive table and all existing family data intact. Use D1 Time Travel only for a confirmed database recovery need.

## Historical handoff

The following notes preserve earlier candidate evidence. The status above supersedes earlier pending-check and deployment references.

Updated December 12, 2026 (Central Time).

## Current release status

| Track | Status |
|---|---|
| Production | GitHub main `2dfbabefa83b6e57ce12b489c119e20f8593b48c`. Live service worker and all three worksheet assets matched main. Share PDF and the Gift Planner wording are live. No data or binding change in this check. |
| Plans navigation | `plans-device-review` source `7e4144fbce1be4608483598b926bb87d594b7efb` is based directly on production. Only approved navigation and its rollout cache/build guard are included. Worker regression tests and 320, 375, and 430px Chromium navigation checks passed. The To-Dos route and Memories PIN path passed. Hold the promotion until the iPhone check below. |
| Smart import | `family-reliability-review` source `c4d2234`. Real local Worker tests passed for refresh, tab close/reopen of an event draft, printed shopping-image OCR, cloud-failure-and-retry, exact record IDs, and partial draft recovery. Protected gift drafts restore in the same tab session. Hold for realistic image fixtures and physical-device checks. |
| Calendar | Same reliability source. Local feed tests passed for additions, edits, rescheduling, exclusions, duplicate prevention, access and revocation. Real provider behavior remains unverified. Test and release the provider paths independently. |

Final design is approved. Promotion is authorized per track after its applicable tests pass. Keep integrated builds on test storage and preserve the live Worker, private media and D1 bindings. The isolated Plans preview uses fictional data and the existing demo PIN 1234. Build it with npm run build and ux-review/package-preview.py using --enhancements. This preview exercises navigation without a connected household. An isolated HTTPS Worker with fictional data is still needed for physical integration tests.

### Physical checks

1. Plans preview on iPhone Safari. From Plans, ask a first-time tester to find each of Calendar, Traditions, Christmas Near You, Christmas To-Dos and Christmas Memories with no route hints. Repeat key controls with VoiceOver. Expect all five visible without sideways scrolling, correct destinations, usable VoiceOver labels and the existing Memories PIN gate.
2. Live Lights & Hunts. In Safari and installed Home Screen mode, open Print What’s Left, choose two categories and tap Print to send a job to a physical printer. Expect white paper, clue-specific art, readable names and check circles, with no app interface or black fill. Try Share PDF or Save PDF from Home Screen as a separate path if previously tested only in Safari. Record which mode passed and any paper defects.
3. Smart import when a connected test build is available. Use fictional photos of a printed event flyer, handwritten wish list, shopping list and multi-event schedule. Review, edit a row, refresh, and reopen the draft. Non-gift drafts should also return after closing the app on the same signed-in device. Gift drafts must remain PIN-protected and restore on same-tab refresh; sign-out clears them. The expected result is editable recognized rows, clear gaps where information is missing, and one saved record per confirmed row. Realistic anonymized photos can also be supplied now for offline recognition tests.
4. Provider checks when a fictional HTTPS calendar feed is available. Follow Events in Keep my calendar updated, subscribe by URL in the provider, then create a second event, move its time, exclude it and remove the first event. After provider refresh, expect one eligible event per ID at the correct local time, exclusions/removals reflected, and protected entries absent. Disconnect and verify the old feed URL stops serving events; provider caches may take time to clear. Record the provider and actual refresh outcome, without sharing the URL.

## Production release — December 12, 2026 CT

- Kaitlyn approved production deployment. GitHub main was fast-forwarded to `0cb372349e2de6d089b5c5a920d8ada322a04c72`. Cloudflare Workers Builds marked version `453f531a` Ready and serving 100% of production traffic. Live worksheet assets were verified against the candidate. No Worker source, migrations or bindings changed.
- Rollback target is Cloudflare Worker version `dce737e0`, built from `91d6ec38139eaaba6ee662efb3088553ebe6f22a`. Restore traffic there if necessary and reconcile GitHub main. Leave D1 and private R2 data intact.

## Latest approvals and verification

- Kaitlyn approved the 12- and 42-clue designs and Share PDF. Preserve the illustrated layout and existing actions. Her previous pass applies to Share PDF only. Direct physical printing and Home Screen mode remain unverified. The production rollout above occurred before that verification was recorded. Close the gap by printing from Safari and installed Home Screen mode, and record the iOS version, printer and separate outcomes.
- Tracks B–D preview on `family-navigation-review`, based on `scan-review-refinement`. Plans gives Calendar, Traditions, Christmas Near You, Christmas To-Dos, and Christmas Memories direct entry points. Traditions links to Bucket List and Calendar shows coming-up items near the top. Calendar export uses the family-facing action names. The 320px Chromium preview smoke covered destination visibility, Traditions to Bucket List, local events and Add Event. Parser and calendar feed unit checks passed. The preview contains fictional data. External Apple Calendar, Google Calendar, Outlook and Skylight checks and uncoached first-use testing remain pending.
- Build the updated Family Preview with `npm run build` and `python ux-review/package-preview.py Santa-HQ-Family-Review.html --enhancements --simple`. This is development review material. Separate release candidates and approve them before deployment.

## Recovered baselines

- The pre-worksheet production baseline was `91d6ec38139eaaba6ee662efb3088553ebe6f22a`. The active worksheet release and rollback version are recorded above.
- Track A branches directly from that baseline. Local recovered worksheet implementation `53966c7` and tested source candidate `8cc4c38` contain only hunt print assets, packaging and regression coverage.
- Track B–D source is recoverable on GitHub `simplicity-review` at `275de5d`. Local `fc01cb0` has an identical tree. It contains progressive onboarding and Plans updates, local list OCR/review, one-off calendar export and revocable feeds. This was a historical development baseline. See current approvals and release gates below. Split them into separately reviewable release changes before deployment.
- Recovered preview and audit: prior workspace `simple/Santa-HQ-Family-Preview.html` and `simple/Santa-HQ-Audit.html`. Prior print artifacts: `review2/`. Rebuild the current fictional hunt preview with `npm run build` followed by `python ux-review/package-hunt-play.py Santa-HQ-Worksheet-Preview.html --hunt-print`.
- Updated artifact: Santa-HQ-Worksheet-Preview.html (fictional data). Browser-generated samples are produced by worksheet-samples.py through the actual Save PDF control.
- The older `santa-hunt-final` checkout still has staged play-first changes on a divergent Lights & Hunts branch. Leave them in place as historical work. Use the released baseline for print and compare any needed behavior against it before porting. The recovered worksheet and broader worktrees had clean tracked files, with local Wrangler state, copied migrations, dependencies and public build output only.

## Locked product decisions

Modern Peppermint artwork and North Pole environments. Keep the direct virtual pet Stables, incremental Christmas Readiness, and existing animations. Keep enhanced Santa Tracker, customizable Tradition Planners, Christmas Memories and voice fixes. Maintain play-first Classic versus Photo Hunt behavior, 125 Mega clues with a 100-find goal, and Friends & Photos with unseen activity retained until viewed. Preserve family sharing, grown-up permissions and PIN-protected surprises.

## Track A — illustrated worksheets

- Kaitlyn reported “Passed” in response to the Share PDF candidate (`5bf0947`). Record this as a user-reported pass for the latest worksheet sharing change. Device mode, paper output and printer details were not specified. The worksheet was subsequently approved and deployed; physical paper output has not been confirmed.
- Share PDF is the primary worksheet action. It passes the same prepared PDF as Save PDF to the native file share sheet. Unsupported browsers download the PDF. If native sharing rejects the file, the status message points to Save PDF. Include native Share PDF, cancellation and sharing from the installed Home Screen app in physical iPhone checks.

- The pre-fix implementation printed the active modal with top-level app print styles. That is the observed code path behind the reported failure. The precise iOS compositor failure has not been reproduced on a physical device.
- Candidate generates opaque white US Letter worksheets from the loaded clue art. Print opens an isolated document containing only the completed page images. Save PDF embeds the same rendered pages and remains available if the browser cannot prepare the print frame. Selection and rendering do not write progress. No Worker, binding or migration change.
- Recovery and local test procedures are in `ux-review/hunt-worker-integration.py`, `ux-review/worksheet-samples.py` and `ux-review/worksheet-verify.py`. Use local Wrangler with disposable D1/R2 and a fictional PASSWORD_PEPPER. The checked-in migrations reside at repository root. Copy 0001–0012 to the configured local migrations directory before applying to an empty local database.
- Verified locally in mobile-profile Chromium and the real Worker with isolated D1/R2. The app produced 1, 6, 12, 24, 37 and 125-clue PDFs in color and ink-friendly mode. Each saved page is Letter with one opaque 1836 × 2376 image, white margins and illustrated tiles. Rendering matched Chromium pagination of the isolated frame (1, 1, 1, 1, 2 and 6 pages). A separate run switched to All Clues, deselected all categories and selected two explicitly. All browser worksheet runs checked that live team progress was unchanged. Worker tests and the full hunt browser integration passed.
- Release gate: use an isolated HTTPS Worker preview with fictional hunt data, exercise the candidate's real Print and Save PDF actions in physical iPhone Safari and installed Home Screen mode, then print to paper. Compare checked categories, rare art, pagination, margins, and ink mode. Record OS version, printer, and outcome. An offline HTML preview is for review only. Obtain candidate approval after verification.

## Tracks B–D

- **Simplicity.** Validate the five-goal Plans structure and fewer decision points in Gifts and Shopping. Complete the whole-app task audit and uncoached first-use testing. Record actual task completion, taps, decisions, wrong turns, assistance and data entry separately from scripted path counts.
- **OCR.** Continue on `scan-review-refinement` at `87f55fe`, based on the broader candidate for development. Compact selectable rows now expose detailed fields on demand, flag missing dates and preserve extracted text, row edits and selection when the editor closes in the current app session. Original photos are not retained in these drafts. Before release, isolate OCR from the broader branch, verify partial-save and retry behavior, extend planner hooks, and test realistic printed, handwritten, multi-event and iPhone fixtures.
- **Calendars.** Reuse the scoped revocable feeds and one-time export. Verify household-local display, saved provider preferences, row/category selection, feed changes and privacy using fictional entries in Apple, Google, Outlook and Skylight. Verify actual refresh behavior by provider. Calendar candidate adds only `0013_calendar_links.sql`; production migration state needs an authenticated check before approval.
- Local scan parser and calendar unit tests passed. The real Worker browser suite passed event import with a closed and restored edited draft, synthetic printed shopping OCR, batch gift saving, calendar preview with Central Time data, private feed access, and link revocation. Physical iPhone, external calendar providers, and observed first-use tests remain pending. Broader UX changes are outside Track A.

## Deployment and rollback

Track A is deployed as recorded above. Tracks B–D remain pending verification and explicit approval. Before deployment, identify the current Cloudflare version and rollback target, confirm backup and D1 migration state, and verify the configured private media, D1 and KV bindings. Keep the current Worker version and existing data. Use an additive migration only where required and verify the specific production workflow after release.

## Focused family refinements

The current Plans information architecture, compact import rows and calendar terminology are approved. Keep all five Plans destinations, including the visible Christmas Memories entry. The `family-refinements-review` branch is for user review only. It has no production rollout. Before any rollout, reconcile this development branch with production main and preserve the separately released worksheet. The only candidate database migration is the existing additive `0013_calendar_links.sql`.

- Gift entry keeps Save Idea as the primary action. Placement and the advanced photo form are optional disclosures. Scan or paste remains in the same entry flow.
- Import opens incomplete selected rows automatically. Account-scoped text drafts for events, shopping and traditions survive refresh or reopening the app for 24 hours on the same device. Protected gift drafts use tab session storage and require Surprises access before restoration. Photos are never persisted as drafts. Signing out clears that account’s scan drafts on this device. Gift retry IDs stay stable; completed rows are removed from the retained draft. Calendar event imports skip identical name, date and start time. Review existing public movie, baking and unwrapped storybook schedules alongside Advent and Kindness.
- Calendar subscription categories include future eligible activities. Existing ID-only selections remain readable. The feed combines selected IDs and categories without repeating activities, keeps stable event UIDs, and retains the stored subscription zone. Feed access still requires an unguessable revocable URL. Apple Calendar, Google Calendar, Outlook and Skylight require hands-on checks with a fictional feed on the corresponding provider surfaces.
- Production still serves the independent Track A worksheet and Share PDF release. Physical direct printing in Safari and Home Screen mode remains open.

### Whole-app task audit

| Area | Primary family task | Path reviewed and remaining evidence |
|---|---|---|
| Home and onboarding | Start the family’s first task | Direct destinations and optional setup exist. Observe new users finding Add Gift, Add Event and Join Hunt without instruction. |
| Calendar and local events | See today or add a plan | Five Plans destinations stay visible at narrow widths. Calendar surfaces Add event and coming-up items. Validate event editing and the local outing to Calendar flow in physical Safari. |
| Traditions and Memories | Continue a tradition or save a memory | Tradition schedules and Bucket List are under Traditions. Christmas Memories has its own primary entry. Observe a first-time family returning to today's activity and attaching a memory. |
| Gifts, Compare and Shopping | Add a gift, compare piles or check off an item | Board and Compare are distinct tasks. Save Idea is the primary entry action, with optional price, photo and placement. Verify recipient context, PIN relock, link preview and Shopping entry on device. |
| Lights & Hunts and Friends & Photos | Continue a hunt or share a discovery | Maintain Classic and Photo Hunt tap differences and the named Friends & Photos destination. Exercise camera, resume, private sharing and physical print in both iPhone modes. |
| Kids View | Play or send Santa a message | Preserve the village, Stables and Tracker destinations and current artwork. Verify reduced motion, VoiceOver, photo/voice permissions and parent exit on device. |
| Family, settings and sharing | Manage household access | Keep access controls behind grown-up verification. Verify second-device isolation, sign-out and returning family state. |
| Personal calendar | Add once or keep updated | Both actions are explicit. Hands-on provider import, refresh and cancellation remain open. |

This is a path audit, not observed first-use research. Capture completion, taps, wrong turns and requests for help with representative users before release sign-off.

The fictional Worker and mobile Chromium integration exercised refreshed event draft restoration, printed-list OCR, batch gift persistence, a subscription URL and revocation. A simulated partial save exercised automatic missing-date expansion, recovery of the unfinished row and stable retry ID. SQLite calendar tests covered category additions, removal, overlap deduplication and stored zone. Real photographs, handwritten schedules, observed first-use testing, physical iPhone and printer checks, and provider compatibility remain release blockers. Protected gift drafts intentionally restore after refresh in the same tab session. Full close recovery for them still needs a protected durable store.

## Final design approval and reliability review

The user approved the current direction and authorized only independently verified production changes. Keep the broader `family-reliability-review` branch out of production until applicable device and provider checks pass.

- Gift details uses the direct “Add photo or details” action. Protected gift imports now retain unconfirmed rows until the server confirms records by their stable IDs. A local Worker browser test intercepted real gift writes with a 503, verified that the editor remained open with both unsynchronized rows, retried successfully, and found exactly the two original IDs on the server. Separate browser coverage verified a partially completed import retains the unfinished row and its ID. Account-scoped draft recovery after refresh and printed shopping-image OCR were exercised.
- Calendar controls show which events are included through a subscription category, and unchecking an inherited event excludes that ID. Local feed tests verified a new event, overlap deduplication, exclusion, renaming, rescheduling, removal, household time zone and revocation. The tests used a local feed implementation with SQLite, not a provider account. Provider refresh and cancellation handling remains unverified in Apple Calendar, Google Calendar, Outlook and Skylight.
- The independent worksheet remains live. Paper output in iPhone Safari and installed Home Screen mode, realistic photographed flyers and handwriting, app closure scenarios beyond refresh, observed first-use, and physical iPhone accessibility checks remain open. Keep those gaps distinct from the supported browser and Worker regressions.

### Independent Gift Planner wording release

- Production main `2dfbabefa83b6e57ce12b489c119e20f8593b48c` updates the existing Gift Board action to “Add photo or details” and increments the service worker cache. A local Worker mobile browser check opened the details form with the keyboard. The production homepage and service worker matched the release byte for byte. The live illustrated worksheet script matched its earlier release.
- This release has no Worker source, database migration, media, or binding changes. The previously active worksheet Worker version `453f531a` is the rollback target for this wording release. The draft-sync and calendar changes remain on the review branch.
