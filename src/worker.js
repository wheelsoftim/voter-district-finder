// Alaska Voter District Finder — served at wheelsoftim.com/vote
// Stateless address lookup -> Alaska State House, State Senate, Local Assembly, U.S. Congress, and Governor.
import { config } from "./config.js";
import { renderPage } from "./page.js";
import { SOURCES, STATEWIDE } from "./officials.js";
import { loadState, runWeeklyRefresh, getHealth, isStale, formatMMDDYYYY, HOST_KEY } from "./refresh.js";
import barJS from "./shared/bar.js" with { type: "text" };
import configJS from "./config.js" with { type: "text" };

const BASE = !config.basePath || config.basePath === "/" ? "" : "/" + String(config.basePath).replace(/^\/+|\/+$/g, "");
const HOME = BASE || "/";
const PAGE = renderPage(config);

const MOA = "https://services2.arcgis.com/Ce3DhLRthdwbHlfF/arcgis/rest/services";
const MSB = "https://maps.matsugov.us/map/rest/services/OpenData";
const DCRA = "https://maps.commerce.alaska.gov/server/rest/services/Govt_Related/Govt_House_and_Senate_Districts/MapServer";
const CENSUS = "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";

const json = (o, s = 200, extra = {}) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json;charset=utf-8", ...extra } });

async function getJSON(url) {
  const r = await fetch(url, {
    headers: { "user-agent": "AlaskaVoterDistrictFinder/1 (wheelsoftim.com)" },
    cf: { cacheTtl: 3600 }
  });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

// ---------- address suggest (MOA + Mat-Su parcel points, Census fallback for rest of AK) ----------
async function suggest(q) {
  q = q.replace(/[^0-9A-Za-z #.,\-]/g, "").trim().toUpperCase();
  if (q.length < 3) return [];
  const like = q.replace(/,/g, " ").replace(/\s+/g, " ").replace(/'/g, "''");

  const moa = getJSON(`${MOA}/Addresses_Hosted/FeatureServer/0/query?${new URLSearchParams({
    where: `UPPER(FULL_ADDRESS) LIKE '${like}%'`,
    outFields: "FULL_ADDRESS,STREET_ADDRESS",
    outSR: "4326",
    resultRecordCount: "8",
    orderByFields: "FULL_ADDRESS",
    f: "json"
  })}`).catch(() => ({}));

  const msb = getJSON(`${MSB}/PublicSafety_Addresses/MapServer/0/query?${new URLSearchParams({
    where: `UPPER(ADDRESS) LIKE '${like}%'`,
    outFields: "ADDRESS,COMMUNITY,LAT,LONG",
    returnGeometry: "false",
    resultRecordCount: "8",
    orderByFields: "ADDRESS",
    f: "json"
  })}`).catch(() => ({}));

  const [a, b] = await Promise.all([moa, msb]);
  const seen = new Set(), out = [];

  for (const f of a.features || []) {
    const l = f.attributes.FULL_ADDRESS;
    if (!l || seen.has(l) || !f.geometry) continue;
    seen.add(l);
    out.push({ label: l, region: "moa", lat: +f.geometry.y.toFixed(6), lng: +f.geometry.x.toFixed(6) });
  }
  for (const f of b.features || []) {
    const t = f.attributes;
    const c = (t.COMMUNITY || "").toLowerCase().replace(/\b\w/g, m => m.toUpperCase());
    const l = c ? `${t.ADDRESS}, ${c}, AK` : `${t.ADDRESS}, AK`;
    if (!t.ADDRESS || seen.has(l) || !t.LAT) continue;
    seen.add(l);
    out.push({ label: l, region: "msb", lat: +(+t.LAT).toFixed(6), lng: +(+t.LONG).toFixed(6) });
  }

  // Statewide fallback via U.S. Census Geocoder when user types a full street address outside MOA/Mat-Su
  if (out.length < 3 && /^\d+\s+\S/.test(q) && q.length >= 8) {
    const addr = /\b(AK|ALASKA)\b|\b99[5-9]\d\d\b/.test(q) ? q : `${q}, AK`;
    const c = await getJSON(`${CENSUS}?${new URLSearchParams({
      address: addr,
      benchmark: "Public_AR_Current",
      format: "json"
    })}`).catch(() => ({}));
    for (const m of c.result?.addressMatches || []) {
      if (m.addressComponents?.state !== "AK") continue;
      const l = m.matchedAddress;
      if (seen.has(l)) continue;
      seen.add(l);
      out.push({ label: l, region: "ak", lat: +m.coordinates.y.toFixed(6), lng: +m.coordinates.x.toFixed(6) });
    }
  }

  return out.slice(0, 8);
}

// ---------- point-in-polygon district lookup ----------
function pointParams(lng, lat, outFields = "*") {
  return new URLSearchParams({
    geometry: `${lng},${lat}`,
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields,
    returnGeometry: "false",
    f: "json"
  });
}

async function queryPoint(url, lng, lat, outFields = "*") {
  const data = await getJSON(`${url}/query?${pointParams(lng, lat, outFields)}`);
  return data.features || [];
}

function inAlaska(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= 51 && lat <= 72 && ((lng >= -180 && lng <= -129) || (lng >= 172 && lng <= 180));
}

async function lookup(lat, lng, off) {
  const { house: AK_HOUSE, senate: AK_SENATE, moa: MOA_ASSEMBLY, msb: MSB_ASSEMBLY } = off;
  if (!inAlaska(lat, lng)) {
    return { error: "Coordinates are outside Alaska." };
  }

  const [msLeg, dcraHouse, dcraPrecinct, moaAsm, msbAsm] = await Promise.all([
    queryPoint(`${MSB}/Administrative_AKHouseSenateDistricts/FeatureServer/0`, lng, lat, "DISTRICTNUM,SENATEDISTRICT").catch(() => []),
    queryPoint(`${DCRA}/2`, lng, lat, "HouseDistrict,SenateDistrict,DistrictDescription").catch(() => []),
    queryPoint(`${DCRA}/4`, lng, lat, "Precinct_Name").catch(() => []),
    queryPoint(`${MOA}/AssemblyDistrict_Links/FeatureServer/0`, lng, lat, "ASSEMBLY_SECTION").catch(() => []),
    queryPoint(`${MSB}/Administrative_AssemblyDistricts/FeatureServer/0`, lng, lat, "DISTNUM,SCHLBDMEM,SCHLBDURL").catch(() => [])
  ]);

  const houseNum = msLeg[0]?.attributes?.DISTRICTNUM ?? dcraHouse[0]?.attributes?.HouseDistrict ?? null;
  const senateLet = msLeg[0]?.attributes?.SENATEDISTRICT ?? dcraHouse[0]?.attributes?.SenateDistrict ?? null;
  const precinct = dcraPrecinct[0]?.attributes?.Precinct_Name || null;

  if (!houseNum && !senateLet) {
    return { error: "No Alaska legislative district found for that location." };
  }

  const houseKey = String(houseNum);
  const senateKey = String(senateLet).toUpperCase();
  const houseInfo = AK_HOUSE[houseKey];
  const senateInfo = AK_SENATE[senateKey];

  const moaNum = moaAsm[0]?.attributes?.ASSEMBLY_SECTION ?? null;
  const msbNum = msbAsm[0]?.attributes?.DISTNUM ?? null;

  let local = null;
  let boundaryAssembly = null;
  if (moaNum && MOA_ASSEMBLY[String(moaNum)]) {
    const a = MOA_ASSEMBLY[String(moaNum)];
    local = {
      jurisdiction: "Anchorage Assembly",
      type: "moa",
      id: String(moaNum),
      district: `District ${a.district}`,
      area: a.area,
      url: a.url,
      members: a.members
    };
    boundaryAssembly = { type: "moa", id: String(moaNum), label: `Anchorage Assembly ${moaNum}` };
  } else if (msbNum && MSB_ASSEMBLY[String(msbNum)]) {
    const a = MSB_ASSEMBLY[String(msbNum)];
    const sbName = msbAsm[0]?.attributes?.SCHLBDMEM;
    local = {
      jurisdiction: "Mat-Su Borough Assembly",
      type: "msb",
      id: String(msbNum),
      district: `District ${a.district}`,
      area: a.area,
      url: a.url,
      members: a.members,
      ...(sbName ? { schoolBoard: { name: sbName, url: msbAsm[0]?.attributes?.SCHLBDURL || "https://www.matsuk12.us/school-board/overview-and-members" } } : {})
    };
    boundaryAssembly = { type: "msb", id: String(msbNum), label: `Mat-Su Assembly ${msbNum}` };
  }

  return {
    asOf: off.lastValidated,
    asOfLabel: formatMMDDYYYY(off.lastValidated),
    stale: isStale(off.lastValidated, config),
    legislature: off.legislature,
    sources: SOURCES,
    precinct,
    districts: {
      house: houseKey,
      senate: senateKey,
      assembly: boundaryAssembly
    },
    offices: [
      ...(local ? [local] : [{
        jurisdiction: "Municipal / Borough Assembly",
        type: "none",
        district: "Outside Anchorage & Mat-Su",
        area: "Local assembly GIS coverage in this tool covers Anchorage and the Mat-Su Borough. Check your local city or borough website for municipal seats.",
        members: []
      }]),
      {
        jurisdiction: "Alaska State House",
        type: "house",
        id: houseKey,
        district: `House District ${houseKey}`,
        area: houseInfo?.area || dcraHouse[0]?.attributes?.DistrictDescription || "",
        members: houseInfo ? [houseInfo] : []
      },
      {
        jurisdiction: "Alaska State Senate",
        type: "senate",
        id: senateKey,
        district: `Senate District ${senateKey}`,
        area: houseInfo?.area ? `Includes House District ${houseKey} (${houseInfo.area})` : "",
        members: senateInfo ? [senateInfo] : []
      },
      {
        jurisdiction: STATEWIDE.usHouse.office,
        type: "ushouse",
        district: STATEWIDE.usHouse.district,
        area: "Statewide congressional district",
        members: STATEWIDE.usHouse.members
      },
      {
        jurisdiction: STATEWIDE.usSenate.office,
        type: "ussenate",
        district: STATEWIDE.usSenate.district,
        area: "Two statewide seats",
        members: STATEWIDE.usSenate.members
      },
      {
        jurisdiction: STATEWIDE.governor.office,
        type: "governor",
        district: STATEWIDE.governor.district,
        area: "Statewide executive office",
        members: STATEWIDE.governor.members
      }
    ]
  };
}

// ---------- simplified GeoJSON boundary proxy ----------
async function boundary(type, id) {
  if (type === "senate" && /^[A-T]$/.test(id)) {
    try {
      return await getJSON(`${DCRA}/1/query?${new URLSearchParams({
        where: `SenateDistrict='${id}'`,
        outFields: "SenateDistrict",
        outSR: "4326",
        geometryPrecision: "4",
        maxAllowableOffset: "0.001",
        f: "geojson"
      })}`);
    } catch {
      return getJSON(`${MSB}/Administrative_AKHouseSenateDistricts/FeatureServer/0/query?${new URLSearchParams({
        where: `SENATEDISTRICT='${id}'`,
        outFields: "SENATEDISTRICT",
        outSR: "4326",
        geometryPrecision: "4",
        maxAllowableOffset: "0.001",
        f: "geojson"
      })}`);
    }
  }
  let url = null;
  if (type === "house" && /^([1-9]|[1-3]\d|40)$/.test(id)) {
    url = `${MSB}/Administrative_AKHouseSenateDistricts/FeatureServer/0/query?${new URLSearchParams({
      where: `DISTRICTNUM=${id}`,
      outFields: "DISTRICTNUM,SENATEDISTRICT",
      outSR: "4326",
      geometryPrecision: "4",
      maxAllowableOffset: "0.001",
      f: "geojson"
    })}`;
  } else if (type === "moa" && /^[1-6]$/.test(id)) {
    url = `${MOA}/AssemblyDistrict_Links/FeatureServer/0/query?${new URLSearchParams({
      where: `ASSEMBLY_SECTION=${id}`,
      outFields: "ASSEMBLY_SECTION",
      outSR: "4326",
      geometryPrecision: "4",
      maxAllowableOffset: "0.0005",
      f: "geojson"
    })}`;
  } else if (type === "msb" && /^[1-7]$/.test(id)) {
    url = `${MSB}/Administrative_AssemblyDistricts/FeatureServer/0/query?${new URLSearchParams({
      where: `DISTNUM=${id}`,
      outFields: "DISTNUM",
      outSR: "4326",
      geometryPrecision: "4",
      maxAllowableOffset: "0.001",
      f: "geojson"
    })}`;
  }
  if (!url) return null;
  return getJSON(url);
}

// ---------- router ----------
// Remember this deployment's hostname (never a visitor's address) so the weekly hello can name the site.
let hostNoted = "";
async function noteHost(env, host) {
  if (!env?.OFFICIALS_KV || hostNoted === host || /^(localhost|127\.|\[)/.test(host)) return;
  hostNoted = host;
  try {
    if ((await env.OFFICIALS_KV.get(HOST_KEY)) !== host) await env.OFFICIALS_KV.put(HOST_KEY, host);
  } catch {
    // best effort
  }
}

const textResponse = (body, type) =>
  new Response(body, { headers: { "content-type": `${type};charset=utf-8`, "cache-control": "public, max-age=300" } });

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    const path = u.pathname.replace(/\/+$/, "") || "/";
    const q = Object.fromEntries(u.searchParams);

    try {
      if (BASE && path === "/") return Response.redirect(new URL(HOME, req.url).toString(), 302);
      if (path === HOME) {
        if (ctx?.waitUntil) ctx.waitUntil(noteHost(env, u.hostname));
        return textResponse(PAGE, "text/html");
      }
      if (path === `${BASE}/manifest.json`) {
        return json({
          name: config.appName,
          short_name: config.shortName,
          start_url: HOME,
          scope: HOME,
          display: "standalone",
          background_color: "#0f1720",
          theme_color: "#0f1720",
          icons: [{ src: `${BASE}/icon.svg`, sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
        });
      }
      if (path === `${BASE}/icon.svg`) {
        return new Response(ICON, {
          headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" }
        });
      }
      if (path === `${BASE}/shared/bar.js`) return textResponse(barJS, "text/javascript");
      if (path === `${BASE}/config.js`) return textResponse(configJS, "text/javascript");
      if (path === `${BASE}/api/health`) {
        return json(await getHealth(config, env), 200, { "cache-control": "no-store" });
      }
      if (path === `${BASE}/api/suggest`) {
        return json(await suggest(q.q || ""), 200, { "cache-control": "public, max-age=3600" });
      }
      if (path === `${BASE}/api/lookup`) {
        const res = await lookup(+q.lat, +q.lng, await loadState(env));
        return json(res, res.error ? 400 : 200, res.error ? {} : { "cache-control": "public, max-age=3600" });
      }
      if (path === `${BASE}/api/boundary`) {
        const geo = await boundary(q.type || "", (q.id || "").toUpperCase());
        if (!geo) return json({ error: "bad request" }, 400);
        return json(geo, 200, { "cache-control": "public, max-age=86400" });
      }
      return new Response("Not found", { status: 404 });
    } catch (e) {
      return json(
        { error: "Lookup service unavailable, try again shortly.", detail: String(e.message || e).slice(0, 200) },
        502
      );
    }
  },

  // Weekly self-check (see wrangler.toml crons): refresh and validate officeholders, then the optional hello.
  scheduled(_event, env, ctx) {
    ctx.waitUntil(runWeeklyRefresh(config, env));
  }
};

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0f1720"/><rect x="96" y="196" width="320" height="220" rx="28" fill="#1e3a5f"/><rect x="136" y="230" width="240" height="20" rx="10" fill="#0f1720"/><path d="M188 238V116a18 18 0 0 1 18-18h100a18 18 0 0 1 18 18v122z" fill="#f5f2ea"/><path d="m224 168 22 22 44-46" fill="none" stroke="#1e5a8a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><circle cx="380" cy="136" r="14" fill="#e5b84b"/><circle cx="132" cy="136" r="10" fill="#e5b84b" opacity=".75"/></svg>`;
