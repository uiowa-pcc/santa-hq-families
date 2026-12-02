# Christmas Near You — live preview and coverage

## Run the preview

Unzip the preview and open a terminal in its folder. With Node.js 22 or later and internet access, run:

```sh
node near-preview-server.mjs
```

Open http://localhost:4178 in a browser on that computer. No packages, account or paid API key are required. Searches and link checks use current public endpoints. The included verification record documents an earlier run and is never used as a data source. The preview uses the real planner code with a browser-local family calendar.

Try ZIP 52240, 10001, or 80302. Start with Next 7 days, then try This weekend and change the radius. Save an event, add it to your calendar, and check the saved event for changes. Open Calendar → Help me plan to review a local outing or switch back to an at-home idea. Try importing the String Star Ornaments listing from the Iowa City Downtown District. Sites outside the enabled extraction sources use an editable form.

## Source coverage

| Source | Status | Limitation |
| --- | --- | --- |
| Iowa City Downtown District | Live public calendar endpoint tested | One district calendar. Some library events appear through it, but the direct library endpoint blocked automated access. |
| City of Coralville | Live Aisle of Lights listing verified | Covers the citywide display. Related activities remain on the city website. |
| North Liberty Community Library | Live public calendar verified | Library programs only. Unpublished prices remain unknown. |
| National Czech & Slovak Museum & Library | Live events feed verified | Cedar Rapids coverage is limited to this organizer. |
| NYC Parks | Live public open-data feed tested | Parks listings only, and the dataset publishes a limited upcoming window. |
| University of Colorado Boulder | Live public Localist calendar tested | Campus and museum listings only. Public family activities can be sparse on some dates. |
| Civic open-data discovery | Automatic catalog lookup for uncovered areas | Useful only when a jurisdiction publishes a compatible event dataset. It can return no feeds. |

The postal lookup is based on GeoNames' US postal-code dataset, under CC BY 4.0. This is a broad nationwide lookup, and newly issued or unlisted ZIPs can be missing. Distances are straight-line ZIP-area-to-venue estimates. A listing without venue coordinates leaves the distance blank. Organizer images are off unless an image host is configured after review of image reuse rights. App illustrations provide the fallback.

## Operating estimate and configuration

- Default preview and pilot source charges are estimated at **$0**. Public feeds use no paid API. The pilot makes no paid API calls and has no ticketing API integration.
- The family planner uses its existing private profile for saved ZIP and event information. Discovery requests send no ages, calendar entries or gift/family records. Exact ZIPs stay within the app, use a request body, and are resolved against a local postal lookup before public source queries. Only public source data is cached.
- Cache scope is source/area and date window, with four-hour freshness, in-flight request sharing and up to 24 hours of fallback for an existing entry. Cloudflare Cache API cache entries are local to a data center. Existing Worker limits still apply. There is no basis yet for a national traffic or cost guarantee.
- Before production, confirm source reuse terms for repeated ingestion and for any image you enable. Publicly readable pages do not ensure complete coverage or reuse rights. If the organizer feed fails or a listing disappears, the app reports unverified status. It does not infer cancellation from absence.
- The prototype has no database migration and changes neither D1 nor R2 bindings. No deployment or paid provisioning was performed.

Source references: [NYC Parks open data](https://catalog.data.gov/dataset/nyc-parks-public-events-upcoming-14-days), [Localist API](https://developer.localist.com/doc/api), [Ticketmaster access](https://developer.ticketmaster.com/products-and-docs/apis/getting-started/), [Ticketmaster terms](https://www.developer.ticketmaster.com/support/terms-of-use/), [Cloudflare Cache API behavior](https://developers.cloudflare.com/workers/reference/how-the-cache-works/), [GeoNames](https://www.geonames.org/).

## Nationwide discovery pilot

Run `node near-discovery.test.mjs` for the five-area fixture test (Norman,
Boise, Manhattan, Northfield and rural Lanesboro). This tests the real search
adapter against recorded-style indexed results and a simulated KV binding.
It makes no paid or authenticated external calls.

For a separate Worker preview, bind a new KV namespace as
`NEAR_DISCOVERY_CACHE` and supply `NEAR_SEARCH_KEY` as a Worker secret.
Use a free-credit account with a provider-enforced hard prepaid cap and
configure edge rate limits for POST /api/near/events before public access.
The six-hour cache is shared by city and state. One cold refresh tries up
to two search calls, and cached results can be used for up to 24 hours
after a failure. The app does not implement a global atomic spend counter.
At two Brave requests per cold refresh, 500 refreshes use 1,000 requests.
Check the provider account's billing terms and hard cap before enabling it.

Discoveries with an explicit date appear as links under Local listings to
check, separate from confirmed cards and planner suggestions. The pilot
does not infer venue coordinates, price or event time from indexed snippets.
For sites whose policies and access have been reviewed, configure exact
organizer host names in `NEAR_VERIFY_HOSTS`. Only those hosts receive
direct requests. The existing Event JSON-LD extractor promotes relevant
records with venue coordinates inside the user's radius. This setting is
by source host, not a locality-to-calendar mapping. HTML-only pages without
structured data remain links. Source verification does not follow redirects.

Automatic feed crawling and generic iCal/RSS ingestion are future work.
The production bindings in wrangler.json are untouched. Without the pilot
key and KV binding, the existing sources continue to serve verified events.
