// Weekly self-validating officeholder refresh (web-app-standard section 4).
// Pure functions where possible so they can be tested with fixtures; fetch and KV are passed in.
import * as bundled from "./officials.js";

export const KV_KEY = "officials_v1";
export const HOST_KEY = "deployment_host";
const UA = "AlaskaVoterDistrictFinder/1 (wheelsoftim.com)";
const BUNDLED_LEGISLATURE = 34;

const HOUSE_KEYS = Array.from({ length: 40 }, (_, i) => String(i + 1));
const SENATE_KEYS = "ABCDEFGHIJKLMNOPQRST".split("");

// ---------- small helpers ----------
export function formatMMDDYYYY(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? `${m[2]}/${m[3]}/${m[1]}` : "";
}

export function daysBetween(isoA, isoB) {
  const a = Date.parse(`${String(isoA).slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${String(isoB).slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.round((b - a) / 86400000);
}

export function isStale(lastValidated, config, now = new Date()) {
  return daysBetween(lastValidated, now.toISOString()) > (config.staleAfterDays ?? 21);
}

const decodeEntities = (s) =>
  String(s)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8203;|&#x200b;/gi, "");

const clean = (s) => decodeEntities(s).replace(/[​-‍﻿]/g, "").replace(/\s+/g, " ").trim();
const fold = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const NAME_RE = /^[\p{L}][\p{L}.'’\- ]{2,59}$/u;
const PHONE_RE = /^907-\d{3}-\d{4}$/;

function hostOf(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.hostname.toLowerCase() : "";
  } catch {
    return "";
  }
}
const onDomain = (url, domain) => {
  const h = hostOf(url);
  return h === domain || h.endsWith(`.${domain}`);
};

// Cloudflare hides e-mail addresses on pages as hex: first byte is an XOR key.
export function decodeCfEmail(hex) {
  if (!/^[0-9a-f]{4,}$/i.test(hex) || hex.length % 2) return "";
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

// ---------- akleg.gov (House and Senate) ----------
export function parseLegislators(html) {
  // Only the member cards (photo with class "legcenter", then name, then a <dl> of details).
  // The leadership blocks use different markup and are deliberately not matched.
  const re = /<a href="https?:\/\/(?:www\.)?akleg\.gov\/basis\/Member\/Detail\/(\d+)\?code=([A-Za-z0-9]+)"[^>]*>\s*<img [^>]*class="legcenter"[^>]*>\s*<(?:span|strong) class="name"[^>]*>([^<]+)<\/(?:span|strong)>\s*<\/a>\s*<dl>([\s\S]*?)<\/dl>/g;
  const seen = new Set();
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    const [, legislature, code, rawName, dl] = m;
    if (seen.has(code)) continue; // the page lists everyone twice (blocks and list views)
    seen.add(code);
    const f = {};
    for (const p of dl.matchAll(/<dt>\s*([^<]*?)\s*:?\s*<\/dt>\s*<dd>\s*([^<]*?)\s*<\/dd>/g)) {
      f[clean(p[1]).replace(/:$/, "").toLowerCase()] = clean(p[2]);
    }
    const em = /email-protection#([0-9a-f]+)/i.exec(dl);
    out.push({
      legislature: +legislature,
      code,
      name: clean(rawName),
      party: f.party || "",
      district: (f.district || "").toUpperCase(),
      phone: f.phone || "",
      email: em ? decodeCfEmail(em[1]) : "",
      url: `https://www.akleg.gov/basis/Member/Detail/${legislature}?code=${code}`,
    });
  }
  return out;
}

// chamber: "house" | "senate". prev: bundled/KV map keyed by district. Returns { ok, errors, map, changed, legislature }.
export function validateChamber(parsed, chamber, prev, prevLegislature, config) {
  const keys = chamber === "house" ? HOUSE_KEYS : SENATE_KEYS;
  const errors = [];
  const byDistrict = {};
  for (const p of parsed) {
    if (!keys.includes(p.district)) {
      errors.push(`unexpected district "${p.district}" for ${p.name}`);
      continue;
    }
    if (byDistrict[p.district]) errors.push(`district ${p.district} listed twice`);
    byDistrict[p.district] = p;
  }
  for (const k of keys) if (!byDistrict[k]) errors.push(`district ${k} has no member`);
  if (parsed.length !== keys.length) errors.push(`expected ${keys.length} members, found ${parsed.length}`);

  const legs = [...new Set(parsed.map((p) => p.legislature))];
  if (legs.length !== 1) errors.push(`mixed legislature numbers: ${legs.join(",")}`);
  const legislature = legs[0] || prevLegislature;
  if (legs.length === 1 && legs[0] < prevLegislature) errors.push(`Legislature number ${legs[0]} is lower than the stored ${prevLegislature}`);

  for (const p of parsed) {
    const who = `${chamber} ${p.district}`;
    if (!NAME_RE.test(p.name)) errors.push(`${who}: odd name "${p.name}"`);
    if (!/^[\p{L}][\p{L} /\-]{2,39}$/u.test(p.party)) errors.push(`${who}: odd party "${p.party}"`);
    if (!PHONE_RE.test(p.phone)) errors.push(`${who}: odd phone "${p.phone}"`);
    if (p.email && !/^[\w.'\-]+@akleg\.gov$/i.test(p.email)) errors.push(`${who}: odd email "${p.email}"`);
    if (!onDomain(p.url, "akleg.gov")) errors.push(`${who}: url not on akleg.gov`);
  }

  // A seat counts as changed when the member's akleg profile code differs (spelling of a name doesn't count).
  const codeOf = (url) => /code=([A-Za-z0-9]+)/.exec(url || "")?.[1]?.toLowerCase() || "";
  const changedDistricts = keys.filter((k) => byDistrict[k] && prev[k] && codeOf(prev[k].url) !== byDistrict[k].code.toLowerCase());
  const newLegislature = legislature > prevLegislature;
  if (!newLegislature && changedDistricts.length > (config.maxLegislatorChanges ?? 5)) {
    errors.push(`${changedDistricts.length} ${chamber} names changed at once (limit ${config.maxLegislatorChanges ?? 5}) without a new Legislature`);
  }

  if (errors.length) return { ok: false, errors, changed: changedDistricts, legislature };

  const map = {};
  for (const k of keys) {
    const p = byDistrict[k];
    const old = prev[k] || {};
    const same = codeOf(old.url) === p.code.toLowerCase();
    const rec = {
      district: chamber === "house" ? +k : k,
      ...(chamber === "house" ? { area: old.area, senate: old.senate } : {}),
      // Keep an accented spelling (Löki) when the page only dropped the accent for the same person.
      name: same && fold(old.name) === fold(p.name) ? old.name : p.name,
      party: p.party,
      ...(p.email ? { email: p.email } : same && old.email ? { email: old.email } : {}),
      phone: p.phone,
      ...(same && old.districtPhone ? { districtPhone: old.districtPhone } : {}),
      url: p.url,
    };
    map[k] = rec;
  }
  return { ok: true, errors: [], map, changed: changedDistricts, legislature };
}

// ---------- Anchorage Assembly ----------
export function buildMoa(gisJson, catalogueJson, prev, config) {
  const errors = [];
  const feats = (gisJson?.features || []).map((f) => f.attributes || {});
  const sections = {};
  for (const a of feats) sections[String(a.ASSEMBLY_SECTION)] = a;
  const keys = ["1", "2", "3", "4", "5", "6"];
  for (const k of keys) if (!sections[k]) errors.push(`MOA district ${k} missing`);
  if (feats.length !== 6) errors.push(`expected 6 MOA districts, found ${feats.length}`);

  // Cards by district then by lower-case name.
  const cards = {};
  for (const card of Object.values(catalogueJson || {})) {
    const cat = card?.options?.category_name?.[0] || "";
    const dm = /^District (\d)$/.exec(cat);
    if (!dm || !card.title) continue;
    const c = Object.fromEntries((card.options.contacts || []).map((x) => [clean(x.val_header || "").replace(/:$/, ""), clean(x.val_text || "")]));
    (cards[dm[1]] ||= {})[clean(card.title).toLowerCase()] = {
      title: clean(card.title),
      email: c.Email || "",
      phone: c.Text || c.Phone || "",
      termExpires: c["Term Expires"] || "",
      url: card.link ? `${config.sources.moaBase}${card.link}` : "",
    };
  }

  const out = {};
  const seats = new Set();
  let changed = 0;
  for (const k of keys) {
    const a = sections[k];
    const old = prev[k];
    if (!a || !old) continue;
    const members = [];
    for (const n of ["1", "2"]) {
      const name = clean(a[`INCUMBENT${n}`] || "");
      const seat = clean(a[`SEAT${n}`] || "").toUpperCase();
      if (!NAME_RE.test(name)) errors.push(`MOA ${k}: odd name "${name}"`);
      if (!/^[A-Z]$/.test(seat) || seats.has(seat)) errors.push(`MOA ${k}: odd or repeated seat "${seat}"`);
      seats.add(seat);
      const oldM = old.members.find((m) => fold(m.name) === fold(name));
      if (!oldM) changed++;
      const card = cards[k]?.[name.toLowerCase()];
      // GIS upper/lower-cases names oddly ("Mccormick"); prefer the site's card spelling, then the last good one.
      const rec = { seat, name: card?.title || oldM?.name || name, party: "Nonpartisan" };
      const email = card?.email || oldM?.email;
      const phone = card?.phone || oldM?.phone;
      const term = card?.termExpires || oldM?.termExpires;
      const url = card?.url || oldM?.url;
      if (email) {
        if (!/^[\w.'\-]+@anchorageak\.gov$/i.test(email)) errors.push(`MOA ${name}: odd email "${email}"`);
        else rec.email = email;
      }
      if (phone) {
        if (!PHONE_RE.test(phone)) errors.push(`MOA ${name}: odd phone "${phone}"`);
        else rec.phone = phone;
      }
      if (term) rec.termExpires = term;
      if (url) {
        if (!onDomain(url, "muni.org")) errors.push(`MOA ${name}: url not on muni.org`);
        else rec.url = url;
      }
      members.push(rec);
    }
    out[k] = { ...old, members };
  }
  if (changed > (config.maxMoaChanges ?? 4)) errors.push(`${changed} Anchorage Assembly names changed at once (limit ${config.maxMoaChanges ?? 4})`);
  return errors.length ? { ok: false, errors, changed } : { ok: true, errors: [], map: out, changed };
}

// ---------- name-presence check (Mat-Su Assembly, Governor) ----------
// Pages we can't parse reliably: confirm every known name still appears on the official page.
export function verifyNamesOnPage(html, names) {
  const text = clean(String(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ")).toLowerCase();
  // Both the first and last word of each name must appear (as whole words), not just the surname.
  const has = (w) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "u").test(text);
  const missing = names.filter((n) => {
    const parts = n.trim().split(/\s+/).map((w) => w.toLowerCase().replace(/[^\p{L}'-]/gu, "")).filter(Boolean);
    if (!parts.length) return true;
    const ends = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
    return !ends.every(has);
  });
  return { ok: missing.length === 0 && names.length > 0, missing };
}

// ---------- state in KV (bundled data is the starting copy) ----------
export function bundledState() {
  return {
    lastValidated: bundled.AS_OF,
    lastChanged: bundled.AS_OF,
    legislature: BUNDLED_LEGISLATURE,
    house: bundled.AK_HOUSE,
    senate: bundled.AK_SENATE,
    moa: bundled.MOA_ASSEMBLY,
    msb: bundled.MSB_ASSEMBLY,
    governor: bundled.STATEWIDE.governor,
    sources: {},
    needsReview: [],
  };
}

export async function loadState(env) {
  const base = bundledState();
  if (!env?.OFFICIALS_KV) return base;
  try {
    const raw = await env.OFFICIALS_KV.get(KV_KEY, "json");
    if (raw?.lastValidated && raw.house && raw.senate && raw.moa) return { ...base, ...raw };
  } catch {
    // fall back to the bundled copy
  }
  return base;
}

const FETCH_TIMEOUT_MS = 12000;

async function fetchText(url, fetchFn) {
  // Timeout so one hanging source can't delay the KV write for the others.
  const signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(FETCH_TIMEOUT_MS) : undefined;
  const r = await fetchFn(url, { headers: { "user-agent": UA, accept: "text/html,application/json,*/*" }, redirect: "follow", signal });
  if (!r.ok) throw new Error(`${url} answered ${r.status}`);
  return r.text();
}

// Runs every source independently. A failure keeps the last good data for that source.
export async function runWeeklyRefresh(config, env = {}, fetchFn = fetch, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const prev = await loadState(env);
  const next = { ...prev, house: prev.house, senate: prev.senate, moa: prev.moa, sources: { ...(prev.sources || {}) } };
  const needsReview = [];
  const note = (key, r) => {
    const old = next.sources[key] || {};
    next.sources[key] = {
      ok: r.ok,
      checked: today,
      validated: r.ok ? today : old.validated || prev.lastValidated,
      changed: r.changed || [],
      errors: (r.errors || []).slice(0, 8),
    };
    if (!r.ok) needsReview.push(`${key}: ${(r.errors || ["failed"])[0]}`);
  };
  let anyChange = false;

  // Legislature (House and Senate)
  let legislature = prev.legislature || BUNDLED_LEGISLATURE;
  for (const [key, url, chamber] of [["house", config.sources.akHouse, "house"], ["senate", config.sources.akSenate, "senate"]]) {
    try {
      const html = await fetchText(url, fetchFn);
      const v = validateChamber(parseLegislators(html), chamber, prev[key], prev.legislature || BUNDLED_LEGISLATURE, config);
      if (v.ok) {
        next[key] = v.map;
        legislature = Math.max(legislature, v.legislature);
        if (v.changed.length || JSON.stringify(v.map) !== JSON.stringify(prev[key])) anyChange = true;
      }
      note(key, v);
    } catch (e) {
      note(key, { ok: false, errors: [String(e.message || e).slice(0, 160)] });
    }
  }
  next.legislature = legislature;

  // Anchorage Assembly
  try {
    const gis = JSON.parse(await fetchText(config.sources.moaGis, fetchFn));
    let cat = {};
    try {
      cat = JSON.parse(await fetchText(config.sources.moaCatalogue, fetchFn));
    } catch {
      // names come from GIS; contact details fall back to the last good copy
    }
    const v = buildMoa(gis, cat, prev.moa, config);
    if (v.ok) {
      next.moa = v.map;
      if (JSON.stringify(v.map) !== JSON.stringify(prev.moa)) anyChange = true;
    }
    note("moa", v);
  } catch (e) {
    note("moa", { ok: false, errors: [String(e.message || e).slice(0, 160)] });
  }

  // Mat-Su Assembly and Governor: confirm the known names are still on the official page.
  const msbNames = Object.values(prev.msb).flatMap((d) => d.members.map((m) => m.name));
  for (const [key, url, names] of [["msb", config.sources.msbAssembly, msbNames], ["governor", config.sources.governor, prev.governor.members.map((m) => m.name)]]) {
    try {
      const v = verifyNamesOnPage(await fetchText(url, fetchFn), names);
      note(key, { ok: v.ok, errors: v.missing.map((n) => `"${n}" not found on the official page: update needed`) });
    } catch (e) {
      note(key, { ok: false, errors: [String(e.message || e).slice(0, 160)] });
    }
  }

  // Overall dates. lastValidated = the oldest source that must be re-verified.
  const dates = ["house", "senate", "moa", "msb", "governor"].map((k) => next.sources[k]?.validated || prev.lastValidated);
  next.lastValidated = dates.sort()[0];
  next.lastChanged = anyChange ? today : prev.lastChanged;
  next.needsReview = needsReview;
  next.lastRun = today;

  if (env.OFFICIALS_KV) await env.OFFICIALS_KV.put(KV_KEY, JSON.stringify(next));

  // Optional anonymous hello (app, version, hostname only).
  let telemetry = "off";
  if (config.telemetry && config.telemetryUrl) {
    telemetry = "failed";
    try {
      let host = "unknown";
      try {
        host = (await env.OFFICIALS_KV?.get(HOST_KEY)) || host;
      } catch {
        // keep "unknown"
      }
      const r = await fetchFn(config.telemetryUrl, {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": UA },
        body: JSON.stringify({ app: config.appName, version: config.version, host }),
      });
      telemetry = r.ok ? "sent" : `failed ${r.status}`;
    } catch {
      // best effort, silent
    }
  }
  return { ok: needsReview.length === 0, lastValidated: next.lastValidated, sources: next.sources, needsReview, telemetry };
}

// ---------- health ----------
export async function getHealth(config, env = {}, now = new Date()) {
  const s = await loadState(env);
  const stale = isStale(s.lastValidated, config, now);
  return {
    ok: !stale && !(s.needsReview || []).length,
    app: config.appName,
    version: config.version,
    basePath: config.basePath,
    lastValidated: s.lastValidated,
    lastValidatedLabel: formatMMDDYYYY(s.lastValidated),
    lastChanged: s.lastChanged,
    stale,
    legislature: s.legislature,
    kvBound: Boolean(env?.OFFICIALS_KV),
    lastRun: s.lastRun || null,
    needsReview: s.needsReview || [],
    sourceChecks: s.sources || {},
    note: "US Congress members are bundled and updated by hand; they are not part of the weekly check.",
  };
}
