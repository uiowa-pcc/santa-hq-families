# Santa HQ Lights & Hunts usability review

The review compares the approved production source at `5a82a17` with the play-first proposal, using the same Mega Hunt clue catalog and fictional competitions. Open the standalone preview and choose **Proposed**, **Current**, or **Side by side**. Use a made-up team name and any four-digit PIN. Use **Reopen invitation** to verify automatic resumption. Choose **Use demo photo** in the proposed Snap sheet to simulate a camera result. The preview uses no production data or external services.

## Current mobile audit

A first-time relative can join without an account, but the relationship between the invitation, competition, team and optional profile is spread across multiple controls. The new-member welcome draws focus toward personalization after join. A valid existing session already resumes, but it reopens the album-led board, so the user still needs to orient to how to collect.

A passenger looking for one thing has to use the album search or pick a chapter, then open a sticker and choose **Mark found**. The album is enjoyable after an outing. It makes ordinary check-off slower while a child is calling out finds. Search is less forgiving of aliases than the proposed token search. Capture already supports drafts and multi-clue photos, but it opens a choice sheet first, then asks the user to assign clues and choose a scope. A general shared memory has a separate Friends composer or legacy team-photo action. Existing Friends mechanics already support chronological browsing, reactions, comments, separate albums and team scrapbooks. The proposal keeps those mechanics and changes their entry point and labels.

## Task comparison

Counts are application interactions on the reviewed paths. Text entry, system camera actions and OS permission dialogs are listed separately where relevant. These are scripted walkthroughs, not observations of recruited relatives. Physical-device times, unaided task success, and real-world distraction remain unmeasured.

| Task | Current path | Proposed path | What matters |
| --- | --- | --- | --- |
| New invitation | Enter team name and PIN, then **Create a team**. Post-join focus goes to personalization. | Enter name and PIN, then **Join the hunt**. Focus moves into play. | One submit in either case. The invitation names the actual competition, and joining takes one decision before play. |
| Return | Zero taps to reopen with a valid session. For a new device, enter credentials and choose **Sign back in**. | Zero taps to reopen directly into play. **Returning team** selects a dedicated resume path, then sign in with the same two fields. | The explicit mode adds a tap on a fresh device and makes the required credentials clear. The demo checked wrong-PIN recovery. |
| Collect snowman | Type a search, open sticker, tap **Mark found**. | Tap **Collect** on the suggestion. **Undo** appears beside the confirmation. | Two button taps plus search entry become one tap on the tested fresh board. No detail modal. |
| Find a specific character | Type the clue name, then open its sticker options. | Type a partial name or plain-language alias, then collect or add a photo. | Search for **baby yod** finds Grogu. **All clues** exposes all 125 entries in one tap from the main Mega board. |
| One photo with several clues | **Capture → Take photo → select clues → choose sharing scope → save**. | **Snap → take photo → select clues → Collect & share** or **Save privately**. | One less app transition before camera launch and one explicit save decision. Multi-clue association is still a user choice. |
| Share an unscored photo | Open Feed and its Christmas Moment composer, add a photo, then share. | **Snap → photo → Share with friends**, with an optional caption. | Starts with the same action as a find. The caption and no-score path are visible in the preview. |
| React to a friend | **Feed → reaction**. | **Friends → reaction**, or open the quiet recent activity row. | Two taps either way. The social destination is named for the people in it. |
| Start a mini adventure | Find the **Play a Mini Hunt** disclosure, choose a theme, then **Play**. | **Mini adventure → theme → Start mini adventure**. | The action sits beside search, and the mini explains that eligible finds count once toward the current Mega Hunt. |
| Check standings and return | **Scores → Find**. | **Scores → Hunt**. | Two taps either way. Scores remain optional. |
| Review stickers after an outing | The album is the play surface. Pick a chapter. | **Sticker album → chapter**. | An intentional extra tap gives the illustrated album its own destination and makes play lighter. |

The proposed **More** area retains team and access settings, printing, milestones and the Adventure Library. The standalone preview demonstrates switching to a second fictional competition. The actual Adventure Library still owns creating or joining other hunts. The quick board covers Mega Hunt and its linked adventures. Independent and older hunt types keep their current play surfaces in this milestone.

## Verification and release gate

- The existing Worker regression suite exercises authenticated photo access, idempotent photo receipts, multi-clue scoring, PIN resume, organizer controls and Christmas Moments. No Worker schema or production route changes are included in this candidate.
- The standalone fixture exercises UI only. Captions on scored captures and private unscored saves are simulated there. On the existing real Worker, general sharing can use the Christmas Moments endpoint. Private unscored saves and scored-photo captions need a backward-compatible storage contract before they can ship.
- Before release, test against a protected real Worker with isolated D1/R2. Verify same-team cross-device updates, different-team and unauthenticated read denial, upload retries after uncertain responses, both versions of the client, protected photo and draft ownership, archived/team-switch behavior, physical iPhone camera and photo library, VoiceOver, reduced motion, and narrow-width controls. Reconcile existing preferences and test by follow-through on active and completed linked hunts.
- The branch build deliberately stops under Cloudflare Workers Builds. Local asset building and the standalone review remain available. No production deployment is part of this milestone.

## Reproduce

Run the local asset build, then generate the standalone review file and run its Playwright scenario. The preview packager needs the approved baseline commit available locally. The smoke script uses the workspace Chromium browser.

```sh
npm run build
python ux-review/package-hunt-play.py /tmp/Santa-HQ-Lights-Hunts-Preview.html
python ux-review/hunt-play-smoke.py /tmp/Santa-HQ-Lights-Hunts-Preview.html
```

## Sticker and capture refinement

The active Hunt view uses a two-column illustration-first board on phones, with whole-tile collection, a strong collected checkmark, contextual photo access and Undo. Search and All clues are immediately available. Sticker Album and Mini adventures remain adjacent as secondary actions. The full collector's album is still the route for inspecting individual clue options before collecting. Smaller standalone hunts now use the same board and navigation. Pre-collection legacy hunt formats keep their original surface.

Patch `0011_hunt_capture_captions.sql` adds a caption table keyed by capture ID. Existing upload fingerprints are unchanged when the caption is empty. A private unscored capture uses the existing private photo store with no clue association and no score mutation. It is available under More → Private moments to the owning team. Intentional unscored sharing uses the existing Christmas Moments endpoint, including its upload receipt and social actions. Attempted drafts retain their chosen route so resuming an older upload does not submit it to a different endpoint.

In local Wrangler with separate D1 and R2 emulation, the real Worker passed receipt replay, caption conflict, one multi-clue photo with unique scores, other-team and cross-competition access checks, a second PIN session, and independent solo scoring. A mobile Chromium session collected offline, synced after reconnecting, restored a captioned private photo draft after reloading, and saved it with the correct team scope. The Node regression suite also checked old capture receipts after the additive migration. The comparison includes the actual previously approved web client with fictional transport.

Physical iPhone Safari and Home Screen camera permission, camera cancel and retry, photo-library selection, VoiceOver, and older Home Screen upgrade still require hands-on verification. Do not apply the migration to production or promote this branch before the release gate.

## Final release candidate

The play board keeps six suggested sticker positions stable through collection, Undo, and background score refresh. **More ideas** explicitly replaces suggestions. Rare and legendary finds get a restrained visual cue and a spoken status label. Reduced-motion mode removes the animation. Snap shows the photo and optional details above two clear save choices. Friends now renders one stream for general Moments, score recaps and legacy team photos. Legacy photo reactions and comments require an authenticated member of the same competition and a currently shared photo. Unsharing hides associated social data without rewriting the original post or reactions.

The candidate requires `0011_hunt_capture_captions.sql` and `0012_hunt_legacy_photo_social.sql`. Both are additive. Legacy-photo social rows are separate so a rolled-back Worker cannot serve comments after a photo is made private. Apply the migrations first on protected staging and verify existing receipts and captions against both Worker versions. The regression suite covers independent solo, Mega, linked themed challenges and older 9/16-clue formats. Local Worker tests cover photo ownership, forbidden sharing, cross-device team PIN access, retry deduplication, offline queue replay and private photo draft recovery. The offline preview is fixture-only and its demo photo button is excluded from built website assets.

Physical iPhone Safari and Home Screen camera launch, capture and cancel, photo library, VoiceOver, and offline relaunch are the remaining physical release gate. The branch's Cloudflare build guard remains enabled. No production deployment or database operation is part of this candidate.

## Final device gate and rollout

The author sees their newly acknowledged Moments post or scored Snap as soon as Friends refreshes. Existing cards and the reader's visible scroll anchor are kept in place. Incoming posts from other teams still wait behind See new activity. A real mobile Chromium session verified simultaneous own and incoming posts without duplicate cards.

Production before rollout is Worker version `683f4202` serving 100% from `5a82a17a878f2f4e9e004746fb2875ec470b7e99`. Reconfirm before deploying. Use the established protected iPhone preview with its test D1/R2 bindings and fictional data for the physical check. After all device checks pass, verify production bindings, record a D1 recovery bookmark and apply the two additive migrations without replacing records. Promote the verified candidate through GitHub main and confirm the new Worker version serves all production traffic before smoke checks.

If rollback is needed, restore `683f4202` through Cloudflare Deployments and reconcile GitHub main with a revert as needed to prevent an automatic redeploy. Leave D1 tables, data and R2 media intact. The previous Worker was exercised against a migrated local database and retained team access and scores, denied another team's private media request, and withheld the legacy discussion. Recheck the live hunt entry, resume, score view and private media access after rollback.
