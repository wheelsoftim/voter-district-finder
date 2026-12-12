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

### Officeholders (`src/officials.js`)
Static table of seat holders as of **December 7, 2026**, sourced from official government directories:
- Alaska State House & Senate (34th Alaska Legislature, 2025–2026): `https://www.akleg.gov/`
- Municipality of Anchorage Assembly: `https://www.muni.org/departments/assembly/members_leadership/index.php`
- Mat-Su Borough Assembly: `https://www.matsugov.us/assembly`
- Governor of Alaska: `https://gov.alaska.gov/`
- U.S. House (Alaska At-Large) & U.S. Senate: `https://begich.house.gov/`, `https://www.murkowski.senate.gov/`, `https://www.sullivan.senate.gov/`

## Files
- `src/worker.js` — Cloudflare Worker router, geocoding suggest, spatial district lookup, and simplified GeoJSON boundary proxy
- `src/officials.js` — Static seat-holder roster (as of December 7, 2026)
- `src/page.js` — Mobile-first HTML/CSS/JS frontend with Leaflet + OpenStreetMap (no API keys)
- `src/config.js` — One config file: app name, base path, brand, and the apps list for the shared header bar
- `src/shared/bar.js` — Shared `<wot-bar>` header (copy of wheelsoftim-site's `assets/wot-bar.js`; plain ES module, Shadow DOM, no framework)
- `test/bar.test.mjs` — Header bar tests (`node test/bar.test.mjs`)
- `wrangler.toml` — Routes `wheelsoftim.com/vote*`

## Local development & testing
```bash
npx wrangler dev
```
Then open `http://localhost:8787/vote` (or `http://localhost:8787/`, which redirects to `/vote`).

## Privacy & Disclaimer
- No API keys required. No address queries are stored or logged on the server.
- For informational purposes only. Always verify voter registration, precinct, and ballot details with the [Alaska Division of Elections](https://www.elections.alaska.gov/).
