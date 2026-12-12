// Shared config for the Alaska Voter District Finder — the shape
// knowledge/web-app-standard.md describes. The <wot-bar> component
// (src/shared/bar.js) reads brand and apps from here. Keep it simple:
// one config file holds everything that differs between sites.
// Forks: edit this one file to rebrand; set brand.show to false to hide
// the bar. Gemini's copyable-template work builds on this file next.
export const config = {
  app: {
    name: "Alaska Voter District Finder",
    basePath: "/vote",
  },
  brand: {
    name: "Wheels of Tim",
    link: "/",
    show: true,
  },
  // App switcher, in the order the bar shows them. Paths are wheelsoftim.com
  // routes; Vote and Trash live in their own repos under /vote and /trash.
  apps: [
    { name: "Vote", href: "/vote" },
    { name: "Trash", href: "/trash" },
    { name: "Apps", href: "/apps/" },
    { name: "Home", href: "/" },
  ],
};
