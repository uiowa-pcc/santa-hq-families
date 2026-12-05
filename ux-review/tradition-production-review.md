# Tradition Planners production integration review

The candidate runs the existing Santa HQ Worker and Family Access implementation with the approved shared planning architecture. All six planners offer a named quick start with a review step and optional customization. When a Christmas Eve template starts late, only future dates through December 24 are offered. The recipe collection contains 20 original recipes.

## Verified locally

- The production Worker ran in Wrangler with local D1 and R2 bindings and the existing migrations applied to an empty test database. The mobile Chromium review used the real endpoints throughout.
- Two separate browser contexts opened the same fictional family. One queued a plan offline while the other saved a different plan. Reconnection retained both plans. The browser exercised one, several, and all six planners.
- A storybook template selected the family’s owned book first. A locked session received a generic storybook tile. A linked Advent entry completed the original occurrence without adding a second calendar record.
- The baking template combined 4 ¼ cups of flour across two recipes, kept both ingredient references, and excluded the unchecked pantry item. Resubmission kept a single Shopping item.
- The Memory Book loaded a newly saved private R2 photo and a historical inline photo. A second unlocked device in the same household retrieved identical bytes. A locked device, a different household, and a cross-household reference could not retrieve or attach the photo.
- A shared-scope write from an unlocked device applied only shared edits. A stale write was rejected. An older write that omitted the new collections preserved all six planners and historical memories.
- Reuse generated fresh entries in the following year. A December 22 start with a fixed Christmas Eve end persisted three entries.
- Existing account, Kids View, hunts, gifts, links, privacy, and Worker regressions passed. Additional tests cover access projections, recurrence, concurrent merges, linked activities, and ingredient aggregation.

Reproduce with an isolated local Wrangler persistence directory, the existing migrations, and local-only PASSWORD_PEPPER and SURPRISES_PEPPER values. Start Wrangler with dev --local and pass its loopback URL, a Chromium executable, and an output directory to ux-review/tradition-worker-mobile.py. Run the non-browser suite with node --test worker.test.mjs children.test.mjs near-discovery.test.mjs tradition-collection.test.mjs.

## Targeted release refinements

- The schedule review counts unique calendar dates. A December 5 storybook quick start shows 20 reading nights through December 24. A December 22 start through Christmas Eve shows three. Movie plans show their scheduled night count and baking plans show baking days, including when multiple recipes share a day.
- The storybook review and preparation screens distinguish gathered, ready to read, on hand, and still to borrow or purchase. Reading completion, acquisition, gathering, wrapping and numbering remain separately editable. Book covers use existing family-provided links while unlocked. Catalog artwork uses bundled illustrations.
- Baking displays familiar kitchen fractions without changing ingredient amounts or aggregation. The illustrated Memory Book presents notes and photos in a dated, filterable gallery and retains its printable view.
- Today’s Traditions groups active occurrences on Home and Calendar. It shows status and an inline completion action when allowed. Keyboard completion restores focus to the affected row. Locking Surprises closes the in-app private print preview. Files intentionally printed or saved through the operating system remain outside the app's control.

## Storage and release boundaries

The candidate requires no schema migration, bucket creation, configuration change, or paid service. New JPEGs use the existing private MEDIA binding under the household’s tradition-memory/ prefix. The family profile stores a private photo ID. Prior inline photos stay readable and are replaced with an R2 reference only if a household uploads a replacement. The Worker checks that an attached object belongs to the household and the specific memory, and serves it only while the profile references it. An interrupted or superseded upload can leave an unreferenced object in the private bucket. This candidate runs no automatic purge. Images already saved as R2 references require the updated Worker and client to display.

The screenshots use fictional family data in a 390 × 844 mobile Chromium viewport. Live Cloudflare deployment, physical iPhone Safari, physical printing, and device-to-device sync against live infrastructure have not been verified. This review used fictional families persisted through the real Worker and no production records.

## Physical iPhone check before approval

Use an access-protected preview with isolated D1 and R2 resources. From an existing preview Home Screen installation, close and reopen the app after the candidate upgrade. Confirm a previous plan and a queued edit remain. Complete a family-visible item in Today’s Traditions using VoiceOver, then lock Surprises and check that returning with Back, relaunching offline, and opening a previously copied private photo URL never show private titles or photos. Confirm a newly unlocked session can open the Memory Book and its print preview.

## Final release gate

The wording pass uses singular recipe units for fractions at or below one, such as ½ cup and ½ teaspoon, and plural units above one, such as 1 ½ cups. Daily rows keep the Complete action distinct from the Completed status, which includes a decorative checkmark. The unit suite and real Worker mobile run passed again.

Cloudflare showed production Worker version `1b460f34` serving 100% of traffic on December 5, 2026. Its source commit was `95d2f358f5ed3cadcdcebcc7542bab07bfc57216`. Recheck the active version immediately before deployment. Roll back through Workers & Pages → santa-hq-families → Production → Deployments by restoring that immediately preceding version to 100% if a release regression affects privacy, data or core workflows. Leave D1 and R2 intact. During rollback, the previous client does not display the planners or serve the new Memory Book photo route. Restore the fixed application version to resume those experiences.
