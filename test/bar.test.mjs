// Shared <wot-bar> header tests — run: node test/bar.test.mjs
// No browser needed: renderBarHTML / barHiddenOnHost are pure functions.
import { readFileSync } from "node:fs";

// bar.js defines `class WotBar extends HTMLElement` at module level, so
// stub HTMLElement before importing it (no browser here).
globalThis.HTMLElement = class HTMLElement {};
const { renderBarHTML, normalizePath, barHiddenOnHost, WotBar } = await import("../src/shared/bar.js");
const { config } = await import("../src/config.js");

let passed = 0, failed = 0;
function check(name, ok) {
  if (ok) { passed++; console.log(`PASS ${name}`); }
  else { failed++; console.log(`FAIL ${name}`); }
}

const page = readFileSync(new URL("../src/page.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../src/worker.js", import.meta.url), "utf8");
const barSrc = readFileSync(new URL("../src/shared/bar.js", import.meta.url), "utf8");

// Config shape (standard section 1; Gemini's copyable-template work builds on it).
check("config has app name + basePath /vote", config.app?.name === "Alaska Voter District Finder" && config.app?.basePath === "/vote");
check("config brand shown, named Wheels of Tim", config.brand?.show === true && config.brand?.name === "Wheels of Tim");
check("config apps list has Vote, Trash, Apps, Home", ["Vote", "Trash", "Apps", "Home"].every((n) => config.apps?.some((a) => a.name === n)));
check("bar imports ../config.js", barSrc.includes('from "../config.js"'));
check("bar.js is a copy of the site bar (same render, no framework)", barSrc.includes("renderBarHTML") && !barSrc.includes("react") && !barSrc.includes("vue"));

// Rendered bar.
const html = renderBarHTML(config, "/vote");
check("bar renders brand link to /", html.includes('class="brand"') && html.includes('href="/"') && html.includes("Wheels of Tim"));
check("bar marks Vote as current page", html.includes('href="/vote" aria-current="page"'));
check("bar links Trash, Apps, Home", html.includes('href="/trash"') && html.includes('href="/apps/"') && html.includes('href="/"'));
check("bar has menu button for narrow screens", html.includes('class="menu"') && html.includes("aria-expanded"));
check("bar has no duplicate Vote link", (html.match(/\/vote/g) || []).length === 1);
check("normalizePath strips trailing slash", normalizePath("/vote/") === "/vote" && normalizePath("/") === "/");
check("WotBar class is defined", typeof WotBar === "function");

// Hide-on-host logic (this repo is only served on wheelsoftim.com, so the
// bar must show there; the helper itself is tested for the trash config's
// hosts in the trash repo's copy of this test).
check("bar shows on wheelsoftim.com", barHiddenOnHost(config, "wheelsoftim.com") === false);
check("bar shows on www.wheelsoftim.com", barHiddenOnHost(config, "www.wheelsoftim.com") === false);
check("barHiddenOnHost honors brand.show=false", barHiddenOnHost({ brand: { show: false } }, "wheelsoftim.com") === true);

// Page wiring.
check("page contains <wot-bar>", page.includes("<wot-bar></wot-bar>"));
check("page loads the bar as a module from /vote/shared/bar.js", page.includes('<script type="module" src="/vote/shared/bar.js"></script>'));
check("page maps --surface/--text/--border to its own theme vars", page.includes("--surface:var(--card)") && page.includes("--text:var(--ink)") && page.includes("--border:var(--line)"));
check("page has no duplicate Trash link in the footer", !page.includes("Also try the"));
check("page keeps the viewport meta (mobile checklist)", page.includes('width=device-width,initial-scale=1,viewport-fit=cover'));
check("page search input is 17px (no iOS zoom, mobile checklist)", page.includes("font:500 17px"));

// Worker serves the bar + config under /vote.
check("worker serves /vote/shared/bar.js", worker.includes('"/vote/shared/bar.js"') && worker.includes("text/javascript"));
check("worker serves /vote/config.js", worker.includes('"/vote/config.js"'));
check("worker imports bar + config as text", worker.includes('from "./shared/bar.js" with { type: "text" }') && worker.includes('from "./config.js" with { type: "text" }'));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
