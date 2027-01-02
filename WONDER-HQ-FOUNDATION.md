# Wonder HQ · phase 1 review

Working name: Wonder HQ. Christmas remains Santa HQ. One origin, one existing family/account system, with no account re-registration.

## In this review
- A new additive /wonder.html hub; the existing / and /index.html continue to open Santa HQ.
- Local-calendar-month seasonal spotlight; all eight worlds remain shown, and available worlds always have real destinations. Planned worlds are informational, not fake buttons.
- A dedicated Winter Wonders world at /winter.html: illustrated eight-stamp adventure passport, type and collection-status filters, surprise suggestion, optional date planning, collect/undo, year selection, and printable passport. Progress is stored locally by winter season year, not synced to accounts.
- Existing Christmas More menu links to the seasonal directory. Existing hunt, share, kid, gift, calendar, and authentication URLs are unchanged.
- Existing offline service worker adds the new app shell and fonts and preserves its rule never to cache API responses.
- No database migrations, API changes, production data access, or family profile writes.

## Design refinement
- Neutral linen base, editorial serif wordmark and responsive feature layout. Eight original illustrated seasonal scenes have been created for the umbrella brand; the actual Santa HQ world remains unchanged.
- Six personal appearance options, including a seasonal palette. The setting is device-local; no household profile records are accessed or written. World illustrations and dedicated seasonal palettes remain fixed regardless of the personal style.
- Actual features are separate from planned worlds; no placeholder action links.

## Art-directed postcard update
- A bespoke Fraunces type system, patterned theme edging, a striped seasonal postcard feature, a selectable postage-stamp year navigator, and a distinct editorial Up Next section replace the previous equal-card grid.
- The stamp buttons show a real preview of each season; only ready destinations have action links. Personal style choices change the broader graphic pattern and colors without changing seasonal artwork.
- The Fraunces font files are distributed under the included SIL OFL.

## Illustrated hero update
- The approved visual direction is now the interface itself: every season has a complete original illustrated stationery cover, with a live title, status label and accessible action layered over the artwork. A large centered brand wordmark and compact season stamps echo the concept, and the Up Next banner integrates its imagery.
- Selecting a stamp opens a real preview; the detail panel is collapsed by default to avoid duplicating the poster. Ready destinations remain functional, future ones remain planned.
- The theme still changes umbrella brand colors while seasonal artwork is protected.

## Winter Wonders experience
- Eight original illustrated stamps, adventure instructions, supplies, and a simple plan list. December–March planning windows use the ending year as the winter issue. Each issue is independent.
- Local storage is optional; if blocked, changes remain usable for the current visit. No account or calendar changes.
- Print a complete passport with all artwork and collection status.

## Love & Kindness experience
- A dedicated February destination, with six illustrated missions split into kindness and family fun, heart progress, surprise suggestion, completion/undo, optional date planning and independent yearly records.
- An editable Love Note Studio with three stationery options and four starting templates, including a blank option; print one personalized note. Note text is not stored or transmitted.
- Progress is device-local; cross-device family sync and existing calendar integration are intentionally pending.

## Spring Magic experience
- Dedicated spring world at /spring.html, with an annual Easter date calculated for the selected year, four-clue virtual Easter egg quest, and a four-discovery printable field journal.
- Parent tools: multiple Easter basket lists with completed items, editable/reorderable clue trails, printable child-facing clue cards, and an editable official Bunny letter. Parent entry has a spoiler warning, not account authorization or a separate PIN.
- Progress, basket labels/items and clue trails are stored on this device only, scoped to the spring year. Letter text is not persisted or transmitted. No shared calendar integration yet.

## Year-round home base
- An integrated illustrated daybook with today, next seven days, upcoming plans and direct seasonal access. Selectable day strip with in-place agenda and date-aware add-plan/idea actions; custom editorial agenda icon family; three persistent destinations (Home, Calendar, Seasons), consistent app navigation across the built seasonal experiences, responsive mobile dock, and a coordinated illustrated calendar. Seven coordinated appearance palettes are available through My Style, defaulting to Wonder Original (cobalt, bright coral, ivory and ink). Saved palettes recolor shared navigation and home/calendar controls without altering the season artwork. Appearance preferences remain device-local.
- One central monthly calendar with day agenda, recurring annual celebrations, editable custom activities/to-dos, category and date, completion/undo, and 30-day agenda filters. Feb 29 annual records occur Feb 28 in non-leap years. US holiday dates are reference markers, not family plans.
- Source-owned Winter Wonders and Love & Kindness dates are projected into the same calendar, with direct move, completion, undo and date removal through the original record. No duplicate copying. Spring journal/baskets/clues are not calendar events.
- This review does not connect family-account data, Santa HQ gift or Christmas calendar data, existing authorization or external calendars; those require separately tested shared backend integration. All new data remains device-local.

## Release approach
This review branch is intentionally excluded from Worker deployment. Review name, landing page, and January direction. When approved, run full existing build and regression suite with real browser, then release additively before considering any change to the default launch route or installed PWA identity. Preserve deep links even after changing the homepage.

## Subsequent phases
Build shared year-round plans, birthdays, memories and adventure passport incrementally using the existing household authorization boundary and separate seasonal/year-specific records. Do not copy Christmas-specific data into another world or repurpose existing Christmas-only storage. Build each seasonal experience near its actual use period.

## Tests
Run `node --test wonder-worlds.test.mjs wonder-dom.test.mjs winter-passport.test.mjs winter-dom.test.mjs love-club.test.mjs love-dom.test.mjs spring-data.test.mjs spring-dom.test.mjs wonder-planner.test.mjs wonder-home.test.mjs`. Browser and full Worker integration checks must be completed before production deployment.

## Professional home-screen art direction
- Fit-aware condensed weekday typography, a shared editorial grid, clearer weekly month/day labels, compact masthead, fewer redundant navigation links, and an immersive season cover with original cutout artwork.
- Optional local clock times for family plans, carried into yearly occurrences and sorted chronologically. Old records migrate transparently to untimed plans. Source-owned seasonal dates remain date-only, and their completion/move behavior is unchanged.
- Category labels appear only when useful; a 44px completion target preserves a restrained visual checkbox. All seven palettes maintain the same composition and artwork.
- Preview sample data and storage keys are isolated from actual Wonder HQ data. Production remains on its live date.

## December 26 – January 31 spotlight and cultural flight review
- Santa HQ remains accessible throughout the year. Starting December 26, Winter Wonders is the active Home/Seasons spotlight, explicitly presenting winter fun and the New Year until January 31.
- Five new New Year passport adventures join the existing eight winter adventures. Theme and collection filters work independently; surprise suggestions honor both activity theme and type. The new activities use coordinated existing original artwork. Plan, collect, undo and print use existing device-local winter passport keys, and dated activities are reflected in the central calendar. New Year's Eve and New Year's Day are calendar observances; New Year suggestions appear when planning a late-December or January date.
- Santa Tracker expands from 144 to 212 distinct fact entries across 16 illustrated stops. Country-specific celebrations and treats lead the rotation; ten-second automatic cycling, manual next, pause, reduced motion and non-repeating return visits are tested. Existing flight, landmarks and audio remain unchanged.
- Review branch only; before deploying, run real browser and Worker regressions. No production household data is touched.


## January 1 live testing candidate
- Merge production v206 into the full Wonder HQ review, retaining both the Christmas next-year notes/letter and cultural tracker updates in the shared cache.
- Keep Santa HQ as the default launch, preserve all deep links, and expose Wonder HQ at /wonder.html with a link back to Santa HQ. The Home notice explicitly describes device-only plans/progress. No migrations, binding changes, account sync, or production data writes are part of this candidate.
- The release uses the existing production Worker and origins. Parent Easter tools still have a spoiler warning only. Do not store sensitive account information in device-only plans.
- Correct the obsolete empty-household assertion in the legacy children regression test to match the already-released welcoming onboarding contract.

## Family sync release candidate (January 2027)

The existing Santa HQ sign-in and family-device cookies now also authenticate Wonder HQ. The shared Wonder calendar, winter and February passport plans/progress, and public Spring egg and nature progress use the new isolated `wonder_family_state` D1 table. Santa HQ family-visible calendar rows are shown read-only in Wonder; all existing Santa records remain owned by Santa HQ. Private Easter basket lists and editable clue trails remain device-local and, for signed-in households, behind the existing surprise PIN. Style preferences remain local. Guest plans stay device-only until the user explicitly chooses to import missing records into their household.

The new `/api/wonder/state` endpoint derives ownership from the authenticated family device and applies record-level compare-and-swap updates. Conflicting simultaneous changes require explicit resolution. Offline pending records are retained locally under household-specific keys; accounts never share local caches. The endpoint is never cached by the service worker. Kids View cannot access family records.

Review commands: `node --test *test.mjs ux-review/*.test.mjs`, `npm run build`, `python ux-review/wonder-live-smoke.py /path/to/chromium 390`, `python ux-review/wonder-sync-browser.py /path/to/chromium`, and `npx wrangler deploy --dry-run`. Browser tests use fictional accounts and disposable SQLite, not production.

Release sequence after explicit approval: verify D1 recovery point and current live Worker/main; apply additive idempotent migration `0015_wonder_family_sync.sql` to the production database; promote the reviewed commit to main; verify Worker and assets, sign-in and shared calendar; do not import or change real household data without user action. A rollback can retain the isolated table to preserve any new Wonder records.

## Home-day routines · review (January 2027)

A new Home day button on the selected day in Home and Calendar opens a flexible rhythm builder. Users can start balanced, slow, task-friendly, blank, or from their one saved usual routine. Morning, midday, afternoon and evening blocks support names, optional clock times, tags for kids/grown-ups/everyone, activity suggestions, reordering, moving between parts, removing and checkoffs. A dated copy resets completion only for the new date. Calendar dots and day summaries keep routines visible but distinct from events and seasonal plans.

Data is scoped to the existing Wonder household account and stored as validated `routine:YYYY-MM-DD` / `routine:usual` records in the already-deployed Wonder family state table. No D1 migration or change to Santa records. Guest routines are device-only unless expressly imported; shared routine conflict behavior follows the existing optimistic patch protocol. A previously released client can continue sending other record-level patches without replacing routines. A rollback to the v221 **server** after routines are saved is not data-preserving because that server does not recognize the new record type; prefer a forward fix or preserve/restore the Wonder routine records before deploying a compatibility rollback. The review branch is excluded from automatic Worker deployment.

Tested with fictional local accounts: routine creation, optional times, activities, checklist, template reuse with reset completion, separate devices, calendar indicators, date-specific removal, isolation and stale update handling. No real family records written.

### Time-specific activity suggestions
Each part of the day has a distinct set of recommendations (38 total), with three visible favorites and more ideas expandable underneath. Suggestions include an editable start time, an estimated duration, activity category, and intended participants. A suggestion adds to the selected routine with its time when available; if the exact time is already in use it remains flexible until the user chooses another. Saved routine checklists also link directly back to the idea picker for that part of the day. No schema changes or production data imports.
