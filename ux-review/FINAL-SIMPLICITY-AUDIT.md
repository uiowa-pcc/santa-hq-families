# Santa HQ app-wide simplicity audit

Production baseline `d6c365f5e5998d28454aa77b80f75d6924d8a254`. This review keeps the Modern Peppermint artwork and existing account, sharing, PIN, hunt, printing, import and calendar behavior. Candidate changes are for review only.

The audit traces entry, primary action, advanced actions, defaults, intermediate screens and exits. Below, “keep” means the extra interaction served a user decision, preserved privacy or prevented an unwanted write. Browser checks use a fictional family. Screen-path counts are calculated from the implementation and checked on representative paths. They do not measure first-time users’ completion rates.

| Screen or interaction | Already simplified | Remaining friction and candidate treatment |
|---|---|---|
| Home and Today | Illustrated entrances, one-tap continuation for a single hunt, up to three timely family actions | The default title repeated Santa HQ and hunt wording was vague. The title appears once and an empty hunt entry says **Find a hunt**. Keep the multi-hunt chooser because there is no safe default group. |
| First use, sign-in and invite | Email and password suffice, family setup is optional, invitations lead to account entry | Put the required fields ahead of the optional **Family setup** disclosure. Keep verification, password reset, recovery code and their error states distinct. |
| Christmas Plans, Bucket List and Eve/Morning | Five visible destinations. Bucket List under Traditions, preparations contextual | Keep the five destinations and labeled Eve/Morning path. Today and upcoming events retain priority. Scheduling an activity still needs a date; optional supplies and advance prep remain contextual. |
| Christmas Near You | Direct destination and event details, with time selection when saving | Keep location and date decisions because they affect actual recommendations. Preserve free filtering and short weekend lists. |
| Calendar, manual events and import review | Add Event near the top, date default, optional notes, date uncertainties expanded, calendar export and follow grouped by intent | Keep time, household visibility, inclusion and exclusion review. Import drafts and partial-save behavior stay in place. |
| Tradition Planners setup and review | Suggested plan has a direct review route, customization can be opened in place | Keep the plan review before dates are committed. It catches bad defaults and enables optional substitutions. Existing setup disclosures remain. |
| Tradition overview, participation and tools | Today/Next, compact dated rows and quick participation already exist | Put the Today/Next action ahead of the decorative progress card. Keep Print and Settings visible, move type-specific library, fill, prep and management actions into **More tradition tools**. |
| Tradition details, alternatives, print and management | Contextual swap or replace, schedule preview, settings and lifecycle commands | Keep upcoming-date swaps, replacements and print format choices separate because they have different consequences. Keep archive, pause and end in management. |
| Gift Board and quick entry | Recipient tabs, inline title/link field, gallery, confirmation separate from purchase | One Board entry point. **Add Gift** focuses the inline field. Scan or paste and the detailed form sit alongside it. Remove duplicate Shopping links from the Board because **Shop** is always in primary navigation. Budgets remain available via Gift tools and Compare. |
| Gift details, compare, purchase and move | Compare separates All Gifts and Confirmed Only. Purchase and placement are separate, with move undo | **Add photo or details** opens the detailed form directly from the Board and carries over the typed name or link and selected recipient. Compare retains direct Add Gift and budget access. Keep destination choices, drag alternatives, purchase confirmation and protection gates. |
| Shopping and wrapping | Inline quick add, contextual row options, one-tap check-off, grouped gifts and supplies | Put the text-entry form before optional Scan and Photo actions. Keep **To buy / Purchased**, budget totals when unlocked, edit, and explicit wrapping states. |
| Christmas Memories, albums and Memory Book | A primary Plans destination, private capture, annual albums and export | Keep PIN and year selection. Photos and notes have different capture steps, and book export is secondary to browsing and saving. |
| Lights & Hunts and print | Resume, search, suggested clues, tap behavior by hunt type, and illustrated Print What’s Left | Keep remaining-clue and combined-category selection, close/undo paths and Share PDF, Print and Save PDF. Guest join still needs a team choice or a PIN. |
| Snap and Friends & Photos | Camera and library paths, private save and explicit sharing, unseen-activity state | Keep Collect & Share distinct from private save. Retain contextual post, reaction and comment controls, and no surprise auto-sharing. |
| Kids View entrance and traveler picker | Tappable village doors and existing traveler preference | Keep traveler selection for more than one child, and a clear exit through the grown-up gate. Preserve today's kid-safe tradition cues. |
| Santa Tracker and city activity | Large flight view, persistent map, optional city visit and Back to Santa | Keep visit and sound controls optional and discoverable. Retain practice controls, reduced motion and Christmas Eve live links. |
| North Pole Post, Santa's letters and message review | Distinct Write, Draw, Talk and Photo paths. Photo choice opens camera or library directly | Keep a preview before sending and the chance to retake or rerecord. Preserve permissions, read-aloud and private parent reply delivery. |
| Toy Workshop and Reindeer Stables | Tap or drag, direct interaction, visual feedback and contextual prompts | Keep decorations, undo and model selection. Care tools stay visible; no separate mini-games. |
| Santa’s House, Magic Window and North Pole adventures | Existing picture-led play and return paths | Keep the self-contained experiences. Function labels and return controls are more useful here than extra written instruction. |
| Family profiles, sharing and Settings | Separate family profiles, adult verification, editable names and child favorites | Use actual child names in Settings. Avatar options open on demand. Adding a child focuses the new name. Put gift backup/export and account recovery in labeled disclosures. Keep sign-out, invite and PIN controls directly visible. |
| Surprises, PIN, device access and destructive dialogs | PIN entry auto-submits after four digits, existing privacy boundaries and recovery safeguards | Keep the gates, relock setting, status feedback and destructive-action confirmations. No changes to authorization or visibility. |

## Before and after

Counts start with the named screen open. A tap is an action activation, excluding typing or an OS file chooser.

| Task | Production | Candidate |
|---|---|---|
| Board → scan or paste | **Add Gift → Scan or paste list** (2) | **Scan or paste list** next to entry (1) |
| Board → add photo/details | **Add Gift → Add photo or details** (2) | **Add photo or details** (1). Carries the Board entry and recipient. |
| Board → basic add | Name/link field, optional recipient, **Save idea** | Same inline path. Header **Add Gift** focuses that same field instead of opening a second form. |
| Board shopping discovery | Shop tab, Shopping header and Shopping List in tools | One primary Shop tab. Compare and gift budgets remain accessible. |
| New account | Optional setup placed before Email and Password | Email and Password precede the single optional disclosure. Required inputs remain two. |
| Open active tradition | Progress and type-specific tools compete with activity/schedule | Today/Next appears first. Print and Settings remain visible. Advanced tools take one extra tap. |
| Add child | Add, locate the new card, tap its name | Add focuses the new name field directly. |
| Find gift backup or select a new avatar | Controls shown at first load | A labeled disclosure reveals each uncommon task. One extra tap in exchange for a shorter default view. |

## Review boundaries

This is a navigation and interaction review, covering the route families and dialogs above. Physical iPhone VoiceOver, AirPrint, camera and audio hardware, and uncoached first-use observation remain distinct from the browser checks. The single preview uses fictional data and simulated calendar responses. Existing production verification and provider-specific evidence stay in the release handoff. No production records or bindings were used.

The 375px fictional browser check passed for the revised paths, including opening the details form with the typed gift name, reviewing two import rows, retaining Compare’s Add Gift path, opening settings tools, and entering each North Pole Post message type. A separate 390px preview check joined the fictional hunt and generated the illustrated worksheet PDF. The production worksheet, service bindings and Worker source are unchanged in this candidate.
