# Alaska Voter District Finder

Mobile-first Cloudflare Worker at **`wheelsoftim.com/vote`** that lets Alaska residents enter a street address and see their voting districts, election precinct, district map outline, and current seat holders with official websites, emails, and phone numbers.

## How it works

### Address geocoding
- **Anchorage**: Municipality of Anchorage official address points (`Addresses_Hosted`, `services2.arcgis.com/Ce3DhLRthdwbHlfF`)
- **Mat-Su Borough**: Mat-Su Borough address points (`PublicSafety_Addresses`, `maps.matsugov.us`)
- **Rest of Alaska**: U.S. Census Geocoder (`geocoding.geo.census.gov`) fallback for full street addresses outside Anchorage/Mat-Su.

### District & precinct GIS layers (ArcGIS REST point-in-polygon + GeoJSON)
- **Alaska State House & State Senate (2022 Proclamation Plan, all 40 House / 20 Senate districts statewide)**:
  - `https://maps.matsugov.us/map/rest/services/OpenData/Administrative_AKHouseSenateDistricts/FeatureServer/0`
  - `https://maps.commerce.alaska.gov/server/rest/services/Govt_Related/Govt_House_and_Senate_Districts/MapServer/2` (House districts)
  - `https://maps.commerce.alaska.gov/server/rest/services/Govt_Related/Govt_House_and_Senate_Districts/MapServer/1` (Senate districts)
- **Alaska Election Precincts**:
  - `https://maps.commerce.alaska.gov/server/rest/services/Govt_Related/Govt_House_and_Senate_Districts/MapServer/4`
- **Anchorage Assembly Districts (Districts 1–6)**:
  - `https://services2.arcgis.com/Ce3DhLRthdwbHlfF/arcgis/rest/services/AssemblyDistrict_Links/FeatureServer/0`
- **Mat-Su Borough Assembly Districts (Districts 1–7)**:
  - `https://maps.matsugov.us/map/rest/services/OpenData/Administrative_AssemblyDistricts/FeatureServer/0`

### Officeholders: weekly self-check (`src/refresh.js`)
`src/officials.js` is only the **starting copy** (as of December 8, 2026). Every Sunday 12:00 UTC a cron job (`scheduled()` in the Worker) re-reads the official sources, checks the result, and stores it in Workers KV with a `lastValidated` and `lastChanged` date:

| Seat | Source | How it is checked |
|---|---|---|
| Alaska House (40) and Senate (20) | `akleg.gov/house.php`, `akleg.gov/senate.php` | Parsed. Must find exactly 40 / 20 members, every district filled once, valid phone, `@akleg.gov` e-mail, https `akleg.gov` links. No more than `maxLegislatorChanges` (5) seats may change at once, unless the Legislature number goes up (new Legislature in January). |
| Anchorage Assembly (12) | MOA's own Assembly GIS layer plus the muni.org member catalogue | Parsed. 6 districts, 12 distinct seats, `@anchorageak.gov` e-mails, muni.org links, at most `maxMoaChanges` (4) names changed. |
| Mat-Su Borough Assembly, Governor | `matsugov.us/assembly`, `gov.alaska.gov` | Not parsed. The page must still show every name we publish; if one is missing it is flagged in `/api/health` for a person to update. |
| U.S. House and Senate | `src/officials.js` | Updated by hand (not part of the weekly check). |

**If a check fails, the last good data stays live** and the page keeps the older date. The page shows "Last validated MM/DD/YYYY"; after 21 days without a good check it says "Could not re-verify since MM/DD/YYYY". `GET /vote/api/health` returns the dates, every source's result, and anything needing review.

Tests: `npm test` (Node 20+, no dependencies; real page structure is mimicked with fixtures and a fake KV).

## Files
- `src/config.js` — everything that differs between copies: name, base path, header-bar apps, source URLs, limits, telemetry
- `src/worker.js` — Cloudflare Worker router, geocoding suggest, spatial district lookup, GeoJSON boundary proxy, `scheduled()` cron
- `src/refresh.js` — weekly parsers, sanity checks, KV storage, health
- `src/officials.js` — starting seat-holder roster (as of December 8, 2026)
- `src/page.js` — Mobile-first HTML/CSS/JS frontend with Leaflet + OpenStreetMap (no API keys)
- `src/shared/bar.js` — the `<wot-bar>` header web component (no dependencies; hide it with `brand.show = false`)
- `test/refresh.test.mjs` — tests
- `wrangler.toml` — deploys to `*.workers.dev`; the custom-domain route is a commented example

## Deploy your own
1. Fork or clone this repo, then `npm install -g wrangler` (or use `npx wrangler`).
2. `npx wrangler login` (free Cloudflare account).
3. `npx wrangler kv namespace create OFFICIALS_KV`, paste the printed `id` into `wrangler.toml` (remove the `#` signs on those three lines).
4. `npx wrangler deploy`. It prints your `*.workers.dev` address. Open `/vote`.
5. Edit `src/config.js` to change what you need:

| To change | Edit in `src/config.js` |
|---|---|
| URL path (`/vote`) | `basePath` (and the `routes` example in `wrangler.toml`) |
| Name shown on the app | `appName`, `shortName` |
| Header bar | `brand` (`show: false` hides it) and `apps` |
| How many name changes the weekly check allows | `maxLegislatorChanges`, `maxMoaChanges` |
| Anonymous usage hello | `telemetry` (see below) |

## Anonymous usage counter (on by default, easy to turn off)
Once a week the cron sends **one** small message to the author's collector at `wheelsoftim.com/hello`: the **app name, the version, and the hostname your copy runs on**. Nothing else: no addresses, searches, visitors or IP addresses are sent or stored. It only exists so the author can see roughly how many copies are running. **To turn it off, set `telemetry: false` in `src/config.js`** (or point `telemetryUrl` at your own collector). Hostnames are learned from the page being served, never from visitors.

## Local development & testing
```bash
npm test
npx wrangler dev
```
Then open `http://localhost:8787/vote` (or `http://localhost:8787/`, which redirects to `/vote`). To try the weekly check locally, add a `[[kv_namespaces]]` block, run `npx wrangler dev --test-scheduled`, and open `http://localhost:8787/cdn-cgi/handler/scheduled`.

## Privacy & Disclaimer
- No API keys required. No address queries are stored or logged on the server.
- For informational purposes only. Always verify voter registration, precinct, and ballot details with the [Alaska Division of Elections](https://www.elections.alaska.gov/).
