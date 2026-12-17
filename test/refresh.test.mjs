// Run: npm test   (Node 20+; no dependencies)
import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
import {
  parseLegislators, validateChamber, buildMoa, verifyNamesOnPage, decodeCfEmail,
  runWeeklyRefresh, getHealth, bundledState, formatMMDDYYYY, isStale, KV_KEY, HOST_KEY,
} from "../src/refresh.js";

const b = bundledState();

// ----- fixture builders that mimic the akleg.gov member cards -----
const cfEmail = (addr) => {
  const key = 0x5a;
  return [key, ...[...addr].map((c) => c.charCodeAt(0) ^ key)].map((n) => n.toString(16).padStart(2, "0")).join("");
};
function card(m, district, legislature = 34, tag = "span") {
  const code = /code=([A-Za-z0-9]+)/.exec(m.url)[1];
  return `<li><a href="http://www.akleg.gov/basis/Member/Detail/${legislature}?code=${code}">
<img src="//akleg.gov/images/x.png" alt="image description" class="legcenter">
<${tag} class="name" style="x">${m.name}</${tag === "span" ? "strong" : tag}></a>
<dl><dt>City:</dt><dd>Town</dd><dt>Party:</dt><dd>${m.party}</dd><dt>District:</dt><dd>${district}</dd>
<dt>Phone:</dt><dd>${m.phone}</dd><dt>Toll Free: </dt><dd>800-000-0000</dd>
<dd><a href="/cdn-cgi/l/email-protection#${cfEmail(m.email || "Representative.X@akleg.gov")}">Email</a></dd></dl></li>`;
}
const leadership = `<li><a href="http://www.akleg.gov/basis/Member/Detail/34?code=kop"><div class="img-holder"></div>
<strong class="name">Chuck Kopp</strong><ul class="list-info"><li>District <span>10</span></li></ul></a></li>`;
function page(map, { legislature = 34, dupes = true, drop = [] } = {}) {
  const cards = Object.entries(map).filter(([k]) => !drop.includes(k)).map(([k, m]) => card(m, k, legislature)).join("\n");
  return `<html>${leadership}<ul class="people-holder">${cards}</ul>${dupes ? `<ul>${cards}</ul>` : ""}</html>`;
}

test("decodeCfEmail round-trips Cloudflare's hidden e-mail format", () => {
  assert.equal(decodeCfEmail(cfEmail("Representative.Jamie.Allard@akleg.gov")), "Representative.Jamie.Allard@akleg.gov");
  assert.equal(decodeCfEmail("zz"), "");
});

test("parseLegislators reads cards, ignores leadership blocks, de-duplicates", () => {
  const out = parseLegislators(page(b.house));
  assert.equal(out.length, 40);
  const k = out.find((p) => p.district === "10");
  assert.equal(k.name, b.house["10"].name);
  assert.equal(k.phone, b.house["10"].phone);
});

test("a normal House and Senate page validate and keep area/senate/districtPhone", () => {
  const v = validateChamber(parseLegislators(page(b.house)), "house", b.house, 34, config);
  assert.equal(v.ok, true, v.errors.join("; "));
  assert.equal(v.map["1"].area, b.house["1"].area);
  assert.equal(v.map["1"].senate, "A");
  assert.equal(v.map["1"].districtPhone, b.house["1"].districtPhone);
  const s = validateChamber(parseLegislators(page(b.senate)), "senate", b.senate, 34, config);
  assert.equal(s.ok, true, s.errors.join("; "));
});

test("a missing seat is rejected", () => {
  const v = validateChamber(parseLegislators(page(b.house, { drop: ["7"] })), "house", b.house, 34, config);
  assert.equal(v.ok, false);
  assert.match(v.errors.join(";"), /district 7 has no member|expected 40/);
});

test("too many seat changes at once is rejected, but allowed for a new Legislature", () => {
  const swapped = JSON.parse(JSON.stringify(b.house));
  for (let i = 1; i <= 8; i++) swapped[i] = { ...swapped[i], name: `New Person${"abcdefgh"[i - 1]}`, url: `https://www.akleg.gov/basis/Member/Detail/34?code=n${i}` };
  const bad = validateChamber(parseLegislators(page(swapped)), "house", b.house, 34, config);
  assert.equal(bad.ok, false);
  assert.match(bad.errors.join(";"), /changed at once/);
  const swapped35 = JSON.parse(JSON.stringify(swapped));
  const ok = validateChamber(parseLegislators(page(swapped35, { legislature: 35 })), "house", b.house, 34, config);
  assert.equal(ok.ok, true, ok.errors.join("; "));
  assert.equal(ok.legislature, 35);
});

test("a bad phone or an off-domain e-mail is rejected", () => {
  const bad = JSON.parse(JSON.stringify(b.house));
  bad["3"].phone = "call me";
  assert.equal(validateChamber(parseLegislators(page(bad)), "house", b.house, 34, config).ok, false);
  const bad2 = JSON.parse(JSON.stringify(b.house));
  bad2["3"].email = "evil@example.com";
  assert.equal(validateChamber(parseLegislators(page(bad2)), "house", b.house, 34, config).ok, false);
});

// ----- Anchorage Assembly -----
const gisFrom = (moa, mutate = (a) => a) => ({
  features: Object.entries(moa).map(([k, d]) => ({
    attributes: mutate({
      ASSEMBLY_SECTION: +k, SEAT1: d.members[0].seat, SEAT2: d.members[1].seat,
      INCUMBENT1: d.members[0].name.toUpperCase().replace(/MC([A-Z])/, "Mc$1"), INCUMBENT2: d.members[1].name,
    }, k),
  })),
});
const catFrom = (moa) => Object.fromEntries(Object.entries(moa).flatMap(([k, d]) => d.members.map((m, i) => [`${k}${i}`, {
  title: m.name, link: new URL(m.url).pathname,
  options: { category_name: [`District ${k}`], contacts: [
    { val_header: "Email:", val_text: `${m.email}&#8203; ` }, { val_header: "Text:", val_text: m.phone }, { val_header: "Term Expires:", val_text: m.termExpires }] },
}])));

test("MOA: GIS names plus catalogue cards give the same roster (case and zero-width junk cleaned)", () => {
  const v = buildMoa(gisFrom(b.moa), catFrom(b.moa), b.moa, config);
  assert.equal(v.ok, true, v.errors.join("; "));
  assert.equal(v.changed, 0);
  assert.deepEqual(v.map["6"].members[0], b.moa["6"].members[0]);
});

test("MOA: five districts, odd e-mail, or a mass change is rejected", () => {
  const g = gisFrom(b.moa);
  g.features.pop();
  assert.equal(buildMoa(g, catFrom(b.moa), b.moa, config).ok, false);
  const cat = catFrom(b.moa);
  cat["10"].options.contacts[0].val_text = "x@example.com";
  assert.equal(buildMoa(gisFrom(b.moa), cat, b.moa, config).ok, false);
  const renamed = gisFrom(b.moa, (a) => ({ ...a, INCUMBENT1: `Someone ${"ABCDEFG"[a.ASSEMBLY_SECTION]}`, INCUMBENT2: `Other ${"ABCDEFG"[a.ASSEMBLY_SECTION]}` }));
  const r = buildMoa(renamed, {}, b.moa, config);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(";"), /changed at once/);
});

test("verifyNamesOnPage finds known names and flags missing ones", () => {
  const html = "<html><script>x</script><title>Governor Home - Jonathan Kreiss-Tomkins</title></html>";
  assert.equal(verifyNamesOnPage(html, ["Jonathan Kreiss-Tomkins"]).ok, true);
  assert.deepEqual(verifyNamesOnPage(html, ["Mike Dunleavy"]).missing, ["Mike Dunleavy"]);
});

test("verifyNamesOnPage needs first and last name, not just the surname", () => {
  const html = "<html>Governor Smith greets Dan Jones</html>";
  assert.deepEqual(verifyNamesOnPage(html, ["Pat Smith"]).missing, ["Pat Smith"]);
  assert.equal(verifyNamesOnPage(html, ["Dan Jones"]).ok, true);
});

test("a Legislature number lower than the stored one is rejected", () => {
  const v = validateChamber(parseLegislators(page(b.house, { legislature: 33 })), "house", b.house, 34, config);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => /lower than the stored/.test(e)));
});

// ----- full weekly run with mocked network and KV -----
const fakeKV = () => {
  const m = new Map();
  return { m, get: async (k, t) => (m.has(k) ? (t === "json" ? JSON.parse(m.get(k)) : m.get(k)) : null), put: async (k, v) => void m.set(k, v) };
};
function mockFetch({ house = page(b.house), senate = page(b.senate), moaGis = gisFrom(b.moa), cat = catFrom(b.moa), msb, gov, fail = [], hello } = {}) {
  const names = Object.values(b.msb).flatMap((d) => d.members.map((x) => x.name)).join(" ");
  const routes = {
    [config.sources.akHouse]: house, [config.sources.akSenate]: senate,
    [config.sources.moaGis]: JSON.stringify(moaGis), [config.sources.moaCatalogue]: JSON.stringify(cat),
    [config.sources.msbAssembly]: msb ?? `<html>${names}</html>`,
    [config.sources.governor]: gov ?? "<title>Governor Home - Jonathan Kreiss-Tomkins</title>",
  };
  const calls = [];
  const f = async (url, init = {}) => {
    calls.push({ url, init });
    if (url === config.telemetryUrl) { hello?.(init); return new Response("ok"); }
    if (fail.includes(url) || !(url in routes)) return new Response("no", { status: 500 });
    return new Response(routes[url], { status: 200 });
  };
  f.calls = calls;
  return f;
}
const NOW = new Date("2026-12-20T12:00:00Z");

test("weekly run publishes validated data to KV, sets dates and sends the anonymous hello", async () => {
  const kv = fakeKV();
  kv.m.set(HOST_KEY, "example.org");
  let body;
  const r = await runWeeklyRefresh(config, { OFFICIALS_KV: kv }, mockFetch({ hello: (i) => (body = JSON.parse(i.body)) }), NOW);
  assert.equal(r.ok, true, JSON.stringify(r.needsReview));
  assert.equal(r.lastValidated, "2026-12-20");
  const saved = JSON.parse(kv.m.get(KV_KEY));
  assert.equal(saved.lastValidated, "2026-12-20");
  assert.equal(saved.house["10"].name, b.house["10"].name);
  assert.deepEqual(Object.keys(body).sort(), ["app", "host", "version"]);
  assert.equal(body.host, "example.org");
});

test("telemetry: false sends nothing", async () => {
  const f = mockFetch();
  const r = await runWeeklyRefresh({ ...config, telemetry: false }, { OFFICIALS_KV: fakeKV() }, f, NOW);
  assert.equal(r.telemetry, "off");
  assert.ok(!f.calls.some((c) => c.url === config.telemetryUrl));
});

test("a failing source keeps the last good data and the old date; the page then reports stale", async () => {
  const kv = fakeKV();
  await runWeeklyRefresh(config, { OFFICIALS_KV: kv }, mockFetch(), NOW);
  const before = JSON.parse(kv.m.get(KV_KEY));
  // Next week: akleg House answers garbage, everything else is fine.
  const later = new Date("2027-01-10T12:00:00Z");
  const r = await runWeeklyRefresh({ ...config, telemetry: false }, { OFFICIALS_KV: kv }, mockFetch({ house: "<html>maintenance</html>" }), later);
  assert.equal(r.ok, false);
  const after = JSON.parse(kv.m.get(KV_KEY));
  assert.deepEqual(after.house, before.house);
  assert.equal(after.sources.house.validated, "2026-12-20");
  assert.equal(after.lastValidated, "2026-12-20");
  assert.equal(after.sources.senate.validated, "2027-01-10");
  assert.equal((await getHealth(config, { OFFICIALS_KV: kv }, later)).stale, false);
  const h = await getHealth(config, { OFFICIALS_KV: kv }, new Date("2027-01-25T12:00:00Z"));
  assert.equal(h.stale, true);
  assert.equal(h.ok, false);
  assert.match(h.needsReview.join(";"), /house/);
});

test("MSB or governor name missing from the official page is flagged, not published", async () => {
  const kv = fakeKV();
  const r = await runWeeklyRefresh({ ...config, telemetry: false }, { OFFICIALS_KV: kv }, mockFetch({ gov: "<title>Governor Home - Somebody Else</title>" }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.needsReview.join(";"), /governor/);
  assert.equal(JSON.parse(kv.m.get(KV_KEY)).sources.governor.validated, "2026-12-08");
});

test("without KV the bundled copy is served and health says so", async () => {
  const h = await getHealth(config, {}, new Date("2026-12-16T00:00:00Z"));
  assert.equal(h.kvBound, false);
  assert.equal(h.lastValidated, "2026-12-08");
  assert.equal(h.stale, false);
});

test("date helpers", () => {
  assert.equal(formatMMDDYYYY("2026-12-08"), "12/08/2026");
  assert.equal(isStale("2026-12-01", config, new Date("2026-12-22T00:00:00Z")), false);
  assert.equal(isStale("2026-12-01", config, new Date("2026-12-23T00:00:00Z")), true);
});
