# Santa HQ release handoff

## December 13, 2026 production release

The final app-wide simplicity initiative is complete. Kaitlyn approved the consolidated preview and authorized production promotion after verification. GitHub main and the live application are on `4ed5f35618926c05b019b716a90f9a7d52c57ff3`. The production service worker, homepage, Home, account and Tradition Planner scripts matched the approved files. The live worksheet, Smart Import and calendar UI scripts also matched their preserved release versions.

- Gift Board keeps one visible entry path. Add Gift focuses the name or link field, and scan or paste and detailed photo entry take one tap. Detailed entry carries over the current input and recipient. Compare retains its Add Gift and budgets controls.
- Home and onboarding surface the next action and required fields first. Shopping quick entry comes before optional photo actions. Tradition Planners surface Today or Next before progress, and Settings groups less-used avatar, backup and recovery controls. The approved artwork and child-facing experiences remain in place.
- The build, Worker unit suite, scan parser, calendar feed, connected mobile-browser import retry and calendar access/revocation tests passed. The revised pathways passed at 320 and 375 CSS pixels. Keyboard focus and targeted axe rules for accessible names, labels, ARIA values and nesting passed on the revised Gift Board actions. The connected hunt regression generated and verified illustrated Letter PDFs in color and ink-friendly modes for selections from 1 to 125 clues, including a combined-category check.
- This release had no Worker source, migration, data, media or binding changes. Rollback target is Worker `81bed1bf` / `d6c365f5e5998d28454aa77b80f75d6924d8a254`. Preserve the existing calendar table and family records for a code-only rollback. The earlier user-reported paper and Skylight passes remain on record. This release used simulated mobile viewports and did not repeat physical iPhone or provider-specific tests.
- The [final interaction audit](https://github.com/uiowa-pcc/santa-hq-families/blob/simplicity-final-review/ux-review/FINAL-SIMPLICITY-AUDIT.md) documents the approved changes and tap counts. Earlier notes below are historical and their pending release references are superseded by this entry.

## Earlier release notes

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

- Kaitlyn reported “Passed” in response to the Share PDF candidate (`5bf0947`). Record this as a user-reported pass for the latest worksheet sharing change. Device mode, paper output and printer details were not specified. The worksheet was later approved and deployed. See the current release history.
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
