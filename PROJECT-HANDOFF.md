# Santa HQ release handoff

Updated December 19, 2026 (Central Time).

## Gift Sort · v195

Production cc62cc1 verified December 19. Live index, sync, guide, sharing editor and service worker matched the tested build. Rollback point a94340e. Private sync supplies household claim IDs only, excluded from shared and locked views. Board and Compare group reserved wishes under Claimed by relatives. Shopping and Christmas Morning exclude these gifts. Wish cards omit placement during a claim. No migration, binding change or gift rewrite. All 18 Worker checks passed, including household and locked access checks. Mobile Chromium with fictional lists verified claims, duplicate prevention, guest undo, owner release and restoration of current and legacy placement. No physical iPhone or private household tested.

## Wish status correction · v194

Production a94340e verified live December 16. Both HTML files, guide renderer, editor and service worker matched the tested build. All 18 Worker checks and mobile Chromium scenarios passed. Rollback point 91525c8. Reserve In Santa’s Bag for explicitly shared purchased items. Distinguish Claimed and You claimed this from Available. Prefer a published wish over an overlapping legacy bag ID. Refresh claims when opening the preview or returning to a shared list. No API, storage, claim or binding changes. Verified with fictional lists, including two anonymous browsers, conflicting claims, undo, updates at the same URL and overlapping IDs. No private household inspected.

## Wish list refinements · v193

Production 91525c8 verified live December 16. Matched both HTML pages, versioned CSS, guide renderer, editor, bag artwork and service worker against tested build. Rollback point 0b0165b. Presentation and cache refresh only. No Worker API, database, binding or artwork changes. Compact personalized interest tags retain explicit photos and art. Claimed gifts show the peppermint bag and coverage status. Purchased items explicitly shared by the organizer appear in an open section. Mobile test now checks profile details, prices, retailer URLs, badge artwork, purchased names and phone widths in addition to the v192 sharing scenarios.

## Family wish list · previous release v192

Production 0b0165b verified live on December 16. All seven published files matched the tested build (index.html, family.html, family-hq.js, family-guide-data.js, family-guide-view.js, family-guide.css and sw.js). Approved preview d06ce59. Previous production and rollback point 25b3cf1. No migration, production data edits or artwork changes. Gift Planner → Share List. Published lists offer Share List, Copy Link and View Shared List. First names are editable, saved only on successful claims, local to each browser and list. Keep the existing family.html#list links and explicit gift selection. Prices, web photos, purchased names and personalized details remain opt-in. An opaque receipt in the claiming browser allows undo for new claims only. Earlier claims and lost receipts use the existing organizer release action.

Run python ux-review/gift-list/build.py for /mnt/data/Santa-HQ-Wish-List-Preview.html. This offline demonstration uses fictional records, simulated links and claim handling. The first gift moved from y=821 to y=311 at 360 pixels in the comparison fixture. Mobile Chromium at 320 pixels also passed an isolated Worker/SQLite publish, signed-out claim, reload and undo. Worker suite passed 18 groups including name privacy, recipient exclusions, stale preview rejection, duplicate claims, forged and outdated receipts, profile photo opt-in and stable links. Run python ux-review/gift-list/mobile.py /path/to/chromium after building. Mobile test covers 320/360/390 pixels, copy, simulated native share payload, guest access, two anonymous browsers, name editing, multiple claims, duplicate rejection, undo, link and claim retention. Physical Safari and native share sheet not tested.

## Lights & Hunts simplicity · approved release v191

Live production 25b3cf1, service worker v191. Approved after preview 281a185. Verified both published HTML documents, hunt.js, hunt-moments.js, mega-ui.js, hunt-play.css and sw.js against local build bytes. Host access checked using published code and an existing local pre-awards fixture. No live user settings changed. Review branch mega-finale-review is excluded from Worker deployment. No migration, binding change or production data writes. Keep the existing 125-clue version checks, 100 goal, original assignments and owner verification. Rollback to 99cf42f if necessary.

Hunt, Scores and Friends & Photos replace the crowded game navigation. Snap sits beside search in Photo Hunts. Tools holds occasional actions. Most Unique Find is an optional zero-point sticker. In-game finale information, voting and verified host controls live in Scores. The management shortcut now opens Scores. Pre-creation host configuration remains available.

Run node prepare-assets.mjs locally, then python ux-review/calm/build.py with Pillow for /tmp/Calm-Hunt.html. The preview uses fictional teams and in-memory activity. It omits live account, invitation and device access. Chromium phone checks at 320 and 360 pixels covered the three tabs, search, collection, photo picker, nomination, mini adventures, album, print options, settings, voting and shelf. The owner-only Scores check now reads the household ID server-side without returning it. Existing competition fixture passed settings changes with identical progress and history. Worker, Mega activity and migration tests passed. The bonus rotates in the regular suggestion pool until nominated and remains searchable. No physical iPhone test in this pass.

## Existing Mega Hunt management compatibility

Rollback baseline b6a372f. No migration or hunt writes. Preserve public numeric counts and goals when projecting household pointers. Direct entry fetches management metadata and corrects stale pointers from the same room version used for play. Unknown counts no longer default to 30. Preserve owner verification. On production 99cf42f settings remain opt-in via Saved hunts & archives → Manage hunt → Hunt Settings · Awards.

Read-only production checks verified matching December competitions were v4 and saved as 125 with goal 100. Local pre-awards SQLite competition passed opt-in and prior score with unchanged records. Worker suite plus compatibility case passed 18 groups. Activity edge cases and mobile Chromium checks passed with simulated missing, stale, string, legacy, solo, locked and verified responses. No live settings changes or physical iPhone test.

## Peace Sign release · December 14, 2026 Central

Replaces Lights in a spiral at Mega index 119 and in applicable ongoing and future themed and legacy hunts. Prior release eeb1465 remains the rollback point. No schema migration. First applicable room read initializes one peace-sign timestamp in the existing catalog table. No submission rewrites. Historical labels use that timestamp. Preserve the separate PEACE word clue. Both Mega catalogs compared with production and only 119 changed. Mobile Chromium with simulated teams passed search, active and archived print inputs and historical shared label. Local Worker tests passed including active and archived stored themes and immutable source JSON. No physical device test for this change.

## Prior Mega release · December 13, 2026 Central

Production main f323ed0 via PR #5 from mega-finale-review 0226ca5. Worker 56de1c8e Ready at 100% on 2026-12-14 02:27:10 UTC. The host approved Surprise as the new competitive Mega default with an optional Most Unique Find vote enabled. No change to active configurations or standalone and solo defaults. Only same-hunt, shared, still-credited linked clue photos count in either mode. Award timing excludes records at or after the deadline. Reactions lack timestamps, so automatic awards freeze before post-end edits, including social and media changes. Existing finalized results remain locked.

Run node worker.test.mjs and node mega-activity.test.mjs. Both passed, along with local Worker scenario checks for default configuration and late activity. SQLite rollback and repeat migration preserved fixture rows. Four-zone cutoff, incomplete history, low participation, ties, asset build and Wrangler dry run passed. Chromium checked active and historical labels, original photo captions, index 86 and printable artwork using fictional responses. Mobile preview passed at 320, 390 and 430. Rebuild Santa-HQ-Mega-iPhone-Check.html with node prepare-assets.mjs then python ux-review/mega-preview.py. The preview uses local photos and simulated teams.

User reported physical iPhone preview pass with simulated teams and local photos. No live multi-team write tests. Verified D1 Time Travel bookmark before migration (recovery timestamp 2026-12-14 02:25:31 UTC). Applied 0014_mega_finales.sql via D1 console. Verified giant-bulbs marker 02:26:11 UTC and empty finale table. No backfill or binding changes. Ten production assets matched the build including both illustrations and print template. Rollback to Worker 9c1ea402 (ab6b50d), leaving additive tables intact. Earlier notes below are historical.

## Surprise Awards preview · December 13, 2026 Central

The latest review on mega-finale-review supersedes the first awards demo below. Production main remains ab6b50d. No deployment or migration applied. The same additive 0014 table supports all three configurations. Classic stays the default and Most Unique Find is an independent optional team vote. The demo starts in Surprise with voting enabled. Run node prepare-assets.mjs then python ux-review/mega-preview.py for Santa-HQ-Surprise-Awards.html.

Surprise keeps the original three and adds up to three distinct recognitions. Thresholds are three days or a three-day streak, four distinct shared photographed finds, eight in a day, four evening finds, two completed minis or cheering two other teams. Skip missing history, all-participant ties and redundant recognitions. Category choice favors uncovered teams, with objective leaders and ties intact. Evening is 8 pm to midnight in the host-selected zone. Only still-credited standard finds count for timing. Shared photos deduplicate by standard clue. Social credit counts distinct other teams once across reactions and comments. No new activity logging. Automatic results freeze at the first authenticated finale read or before a post-end social change.

Verification passed for 17 Worker test groups, asset build, dry-run bindings and 320/390 mobile Chromium preview across the three choices, sample nomination, replacement, voting and Trophy Shelf. Physical iPhone and live multi-device verification remain before release. Review only.

## Current production and Mega Hunt review

Production remains ab6b50d (Worker 9c1ea402, last verified 100% after the welcoming onboarding release). No live changes were made for this preview. Keep this Worker as the rollback point. Existing D1 and private R2 bindings are unchanged.

Review branch `mega-finale-review` starts from ab6b50d. Its build guard prevents automatic deployment. Giant Christmas Light Bulbs replaces the Rare decoration at index 86. The 125 clues, 100 goal, scoring and photo associations stay intact. The original three awards remain the defaults. Enabling Most Unique Find adds an unscored nomination sticker. Voting defaults to one vote per team per award, configurable up to three different teams. Night Owl uses recorded finds from 8 pm to midnight Central. The separate awards record uses a revision guard and stores finalized names and ties. Original hunts with no customization continue to use their existing results path.

Local checks passed for the asset build, Worker suite with SQLite and test media, nomination privacy, locked voting, ties and historical results. Both v3 and v4 client and Worker catalogs matched the baseline outside the new clue. Mobile Chromium exercised the local hunt with a test Worker, photo submission, Friends & Photos and actual PDF download (six US Letter pages, bulbs on page two). Standalone preview passed at 320 and 390 pixels. Run node prepare-assets.mjs and python ux-review/mega-preview.py to rebuild the latest preview. Its teams and media storage are simulated.

Next step is review. No deployment authorized for this update. Before release test physical iPhone camera and voting across devices, verify backup and apply additive 0014_mega_finales.sql before enabling the release. No backfill. Rollback can leave the extra table intact.

## Recovered baselines

- Production Worker `santa-hq-families` serves the hunt page, hunt scripts and service worker byte-for-byte identical to GitHub `main` at `91d6ec38139eaaba6ee662efb3088553ebe6f22a`. This verifies the affected asset, not the Cloudflare version ID or deployment history. Wrangler deployment history requires authenticated Cloudflare access. GitHub returned no push workflow runs for that commit.
- Track A branches directly from that baseline. Local recovered worksheet implementation `53966c7` and tested source candidate `8cc4c38` contain only hunt print assets, packaging and regression coverage.
- Track B–D source is recoverable on GitHub `simplicity-review` at `275de5d`. Local `fc01cb0` has an identical tree. It contains progressive onboarding and Plans updates, local list OCR/review, one-off calendar export and revocable feeds. None of these changes are approved for release. Split them into separately reviewable release changes before deployment.
- Recovered preview and audit: prior workspace `simple/Santa-HQ-Family-Preview.html` and `simple/Santa-HQ-Audit.html`. Prior print artifacts: `review2/`. Rebuild the current fictional hunt preview with `npm run build` followed by `python ux-review/package-hunt-play.py Santa-HQ-Worksheet-Preview.html --hunt-print`.
- Updated artifact: Santa-HQ-Worksheet-Preview.html (fictional data). Browser-generated samples are produced by worksheet-samples.py through the actual Save PDF control.
- The older `santa-hunt-final` checkout still has staged play-first changes on a divergent Lights & Hunts branch. Leave them in place as historical work. Use the released baseline for print and compare any needed behavior against it before porting. The recovered worksheet and broader worktrees had clean tracked files, with local Wrangler state, copied migrations, dependencies and public build output only.

## Locked product decisions

Modern Peppermint artwork and North Pole environments. Keep the direct virtual pet Stables, incremental Christmas Readiness, and existing animations. Keep enhanced Santa Tracker, customizable Tradition Planners, Christmas Memories and voice fixes. Maintain play-first Classic versus Photo Hunt behavior, 125 Mega clues with a 100-find goal, and Friends & Photos with unseen activity retained until viewed. Preserve family sharing, grown-up permissions and PIN-protected surprises.

## Track A — illustrated worksheets

- Kaitlyn reported “Passed” in response to the Share PDF candidate (`5bf0947`). Record this as a user-reported pass for the latest worksheet sharing change. Device mode, paper output and printer details were not specified. Production approval remains pending.
- Share PDF is the primary worksheet action. It passes the same prepared PDF as Save PDF to the native file share sheet. Unsupported browsers download the PDF. If native sharing rejects the file, the status message points to Save PDF. Include native Share PDF, cancellation and sharing from the installed Home Screen app in physical iPhone checks.

- The live implementation prints the active modal with top-level app print styles. That is the observed code path behind the reported failure. The precise iOS compositor failure has not been reproduced on a physical device.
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

Production deployment is pending verification and explicit approval per track. Before deployment, identify the current Cloudflare version and rollback target, confirm backup and D1 migration state, and verify the configured private media, D1 and KV bindings. Keep the current Worker version and existing data. Use an additive migration only where required and verify the specific production workflow after release.

## Final app-wide simplicity review

The review branch is based directly on deployed `d6c365f`. It keeps the original Worker, data schema, calendar and scanner implementations, and illustrated print code. It adds no production bindings. Production remains the approved Plans, import, calendar and worksheet release.

- Board quick entry is the shared starting point for typing or pasting a link, scanning a list, or opening detailed entry. Compare retains its Add Gift and budgets controls. Shopping has a single primary navigation entry and exposes the quick field before the optional image actions.
- Onboarding starts with the required fields and preserves optional family setup. Home retains its approved illustrated destinations. Tradition overview gives Today/Next priority over progress and advanced tools. Settings keeps core account actions visible and moves uncommon backup, recovery and avatar choices behind single labeled disclosures.
- See `ux-review/FINAL-SIMPLICITY-AUDIT.md` for the full path audit and before/after counts. Build the consolidated fictional review with `npm run build` then `python ux-review/package-preview.py Santa-HQ-Final-Simplicity-Preview.html --enhancements --simple --audit`. Calendar responses in the preview are simulated.
- Worker unit tests and calendar and scan checks passed. The 375px browser check covers Board, scanner rows, detailed form handoff, Compare, Shopping, Plans, calendar entry, tradition tools, Settings, Kids destinations and mail composition screens, and onboarding. No new first-use observation or physical device checks were recorded for this candidate. No deployment was authorized for this review branch.

## December 13 calendar-first Christmas Plans review

- Candidate branch `calendar-first-review` starts from `main` at `eeaf65a`, including the latest outing ideas and regional listings. The candidate is for review. The Worker build excludes this branch from deployment. No migrations, production binding changes, or production writes are part of this review.
- Plans opens to Our Calendar with today selected. Make Plans routes to traditions, nearby events, activities, or a manual/imported plan. Scheduled events and activities return to their saved day. Bucket List, preparations, Christmas To-Dos, Christmas Memories, Eve & Morning, and personal calendar management remain accessible in context.
- Rebuild the fictional preview with `npm run build` and `python ux-review/package-preview.py Santa-HQ-Calendar-First-Preview.html --enhancements --simple --calendar-first`. The preview starts December 13 with sample events on December 14 and 15. PIN 1234 applies only to the fictional family. Calendar providers and nearby listings use fixtures in the preview.
- Release verification commands include `npm test`, `node ux-review/calendar.test.mjs`, `node ux-review/scan.test.mjs`, `node ux-review/calendar-first-events.test.mjs`, and `python ux-review/calendar-first-smoke.py <preview-path> <chromium-path>`. Physical iPhone Safari and live organizer coverage for the candidate remain to be checked before production.
- Review verification passed at 320px and 390px in mobile Chromium, including retention of the selected date and filters after a refresh. The release regression suite, calendar and scanner checks, and the nearest-event date-window check passed. The saved interactive artifact is `Santa-HQ-Calendar-First-Preview.html`. Production review and any physical iPhone verification are still pending.

### Date-specific discovery refinement

- Verified live production from Cloudflare Deployments. Worker version `54b9ef36` serves 100% of traffic and maps to `main` commit `eeaf65a`. Preserve this rollback target and the existing production bindings. This discovery change has no migrations.
- Find an Activity starts with four date-specific suggestions and can reveal four more at a time. The public catalogs used by the Tradition Planners feed standalone discovery and use the existing activity scheduling, preparation and Shopping paths. Discovery does not read private countdown assignments or expose wrapped-book plans. Shared standalone recipes are included in calendar feeds. Memory prompts and private entries remain excluded.
- Find an Event leads with the chosen date's results and offers nearby dates and at-home ideas when the day is empty. Both discovery screens return to Make Plans, and saves return to the affected calendar day.
- Build the fictional device preview with `npm run build` and `python ux-review/package-preview.py ../Santa-HQ-Activity-Discovery-Preview.html --enhancements --simple --calendar-first`. Candidate requires a physical iPhone check before promoting the reviewed tree to `main`. Confirm the D1 recovery point before promotion. The GitHub-connected Worker deploys from `main`; verify the active version and smoke-test the live app after promotion.
- Confirmed live Assets, D1, R2 and KV bindings and a seven-day D1 Time Travel window in the Cloudflare dashboard. The Worker dry run, regression suite, calendar subscription privacy, Smart Import parser and event date-window checks passed. The interactive fixture is `Santa-HQ-Activity-Discovery-Preview.html`.
- The discovery smoke test now covers persistence of manual plans through profile sync as well as recipe details, supplies, date-specific events and settings after a refresh. Manual plans use the same record keys as existing family calendar entries.
- Final mobile Chromium smoke passed at 320px and 390px using the staged artifact. The runs cover the empty-event fallback, selected dates, catalog search and deduplication, recipe details and scheduling, manual plan persistence through family sync, Smart Import, and calendar options after refresh. Await the physical iPhone Safari check, then promote to `main` and confirm the Worker rollout.

### Repeatable activities and category shortcuts

- Find an Activity still starts with daily ideas. Movies, Baking, Books, Kindness, Crafts, Outings and Memory-Making are visible category shortcuts.
- Schedule Again creates a separate calendar occurrence. Move Activity edits the selected occurrence. Occurrences retain recipe details and use their own dates, reminders, Shopping List links and calendar feed IDs. Existing Tradition Planner schedules keep their records. Shared feeds exclude protected items and memory prompts.
- No database migration is needed. Release rollback is Worker `54b9ef36` at `eeaf65a`. Preserve the production Assets, D1, R2 and KV bindings.
- Pre-release D1 Time Travel was checked on December 13 around 9:47 a.m. Central and returned a current recovery bookmark. The prior Worker was still serving 100% at version `54b9ef36`. Worker, calendar feed, Smart Import and nearby search tests passed, and the dry run resolved the existing production bindings.
- The 320px mobile browser check verified the popular categories, two independent recipe dates, profile sync, ingredient links, the moved preparation reminder and the original Tradition Planner schedule. Backend tests verified separate subscription event IDs and stable IDs through rescheduling.
- Production promotion to `main` was rejected by deployment review due to the outstanding physical iPhone Safari verification and release confirmation. Production remains `eeaf65a` / Worker `54b9ef36`. Complete the Safari checks using `Santa-HQ-Repeatable-Plans-Device-Check.html` with fictional data, record the result and confirmation, then retry the approved promotion normally. Preserve the existing bindings and verify the deployed Worker afterward.
- The automated mobile checks caught a regression in the manual plan editor. The selected date now prefills the manual form through the original path.

### December 13 production approval

- Kaitlyn reported “Pass deploy” for the physical iPhone Safari checks on the repeatable-plans device preview and explicitly authorized production deployment of the verified candidate at `6d3cba7`.
- The release has no migrations or binding changes. The recoverable prior production version is `54b9ef36` at `eeaf65a`. Verify that Cloudflare moves production traffic to the release after advancing `main`.
- Cloudflare build `a9835826` completed successfully for production commit `3d1e80f` on December 13, 2026. Worker `04ac33e0` was verified at 100% traffic, and the public Santa HQ landing page loaded. No family data was written during the production smoke check. Keep this post-release note on the review branch to avoid a docs-only production redeployment.

## Plan a Day and Other Gifts review

- Production baseline remains `3d1e80f` / Worker `04ac33e0`. Branch `day-and-other-gifts-review` is for preview only and is excluded from the Worker deployment build. This candidate has no migrations or new bindings.
- Make Plans offers Plan a Tradition and Plan a Day. Plan a Day keeps Events, Activities and My Own on the same date, shows that day's agenda, and stays open as items are added. Done returns to the selected calendar date.
- Other Gifts stores recipients and gifts in existing private gift records. The family Board and Compare remain separate. Confirmed unpurchased gifts appear in Shopping and update the same record when purchased. Other Gifts remain excluded from family gift-guide sharing.
- Build the interactive fixture with `npm run build` and `python ux-review/package-preview.py ../Santa-HQ-Plans-and-Other-Gifts-Preview.html --enhancements --simple --calendar-first`. It uses a fictional family, demo PIN 1234, and fixtures for local listings and calendar providers. Keep this candidate out of production until preview review and device verification.
- The 320px and 390px mobile Chromium checks passed for both flows. Worker, calendar feed, Smart Import parser, and date-window checks passed. A physical iPhone check for these refinements remains open.

### Approved refinement awaiting physical iPhone check

- Candidate branch `planning-gifts-device-review` follows the approved Plan a Day and Other Gifts preview at `5002ed4`. December 13 production baseline remains `3d1e80f` / Worker `04ac33e0`. Keep the existing rollback version and Assets, D1, private R2, and KV bindings. No migration is required.
- Other Gifts defaults to Still Needed and shows recipients who need a gift, confirmed gifts to buy, and purchased gifts. Existing gift and recipient editors contain removal controls. Removals require the existing grown-up verification when PIN protection is enabled. Removing a recipient tombstones their associated gifts in one Worker transaction and clears those gifts from Shopping.
- Build the device fixture with `npm run build` and `python ux-review/package-preview.py ../Santa-HQ-Planning-and-Gifts-iPhone-Check.html --enhancements --simple --calendar-first`. On iPhone Safari, use fictional PIN 1234. Verify the selected date, activity filters, search and unfinished custom plan survive switching tabs. Then verify the Other Gifts counts, toggles, confirmation, and removal from Shopping.
- Worker, calendar feed, import parser, and event date-window tests passed. The production-config dry run resolved the existing bindings. Physical iPhone verification is required before promoting this candidate to production. The user has approved deployment once that check passes.
- Automated mobile browser checks passed at 320px and 390px, including tab state, gift counts, both filters, canceled removal, and recipient removal from Shopping.

### December 13 production authorization

- Kaitlyn reported **Pass** for both physical iPhone checks, covering Plan a Day state and Other Gifts. This satisfies the device gate for the approved candidate `f675ca2`.
- Before promotion, Cloudflare showed Worker `04ac33e0` at 100% on `3d1e80f`. Preserve that Worker as the rollback point. The release requires no migration or binding changes.

### December 13 verified production rollout

- Pull request #3 promoted commit `858aa9d`. Cloudflare reports Worker `43e02054` Ready at 100% in production. The public home returned successfully, and the live Plan a Day and Other Gifts scripts matched the approved candidate byte for byte.
- No migration, binding change, or production test records were created. The prior Worker `04ac33e0` at `3d1e80f` remains the rollback point. This post-release record stays on the review branch to avoid a documentation-only production build.

## Welcoming onboarding preview

- Production baseline is commit `858aa9d` / Worker `43e02054`. This candidate is preview-only and requires no migration or binding changes.
- Sign-up requires email and password. Optional adult names and child profiles are independent. New accounts open Home. Settings supports optional household names and roster changes, with the existing account and Surprise PIN protections. Adult names do not grant sign-in access. Invitations remain separate.
- Home keeps the Modern Peppermint artwork and features Christmas Plans and Lights & Hunts. The Kids View doorway appears when children have profiles. Gift Board works with an unassigned idea and Other Gifts keeps separate recipients.
- Build the device fixture with `npm run build` and `python ux-review/package-preview.py ../Santa-HQ-Welcoming-Onboarding-Preview.html --enhancements --simple --calendar-first --onboarding`. Use fictional credentials and demo PIN 1234. No external account, family records, email or event feeds are used in the demo.
- Worker tests passed for solo, adult-only and child-profile registration. Mobile Chromium first-use checks passed at 320px and 390px for all three household types, including Calendar, traditions, local events, activities, Christmas Memories, Gifts, Other Gifts, Shopping, Lights & Hunts and Settings. The test also verifies adding adults and children later. Physical iPhone verification remains open.

### Adult gift recipients and iPhone release check

- The approved onboarding candidate now gives adult household members stable gift recipient IDs. Adult profiles are editable in Settings and selectable on the Gift Board, in details, and in list imports. Editing a name preserves gift assignments. Kids View remains a separate child-profile experience.
- Worker tests and mobile Chromium first-use checks passed for solo, adult-only, and child-profile households. The checks include assigning a gift to an adult, seeing it in Shopping, and retaining the assignment after renaming. The production-config dry run resolved existing bindings. No migration or binding changes are required.
- Device fixture: `Santa-HQ-Adult-Recipients-iPhone-Check.html`. December 13, 2026 — User reported Pass on the iPhone check for adult-only signup, adult gift and Shopping, then adding a child through Settings and accessing Kids View. Approved for release. Maintain the current production rollback point `43e02054` until promotion. This review branch is excluded from deployment builds.
