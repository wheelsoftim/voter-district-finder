// Single configuration file for the Alaska Voter District Finder.
// Forks: edit this file to customize branding, base path and the apps list in the header bar.
export const config = {
  appName: "Alaska Voter District Finder",
  shortName: "My Districts",
  version: "1.1.0",
  // Must start with "/" and have no trailing slash.
  basePath: "/vote",

  // Header bar. Set brand.show = false to hide the <wot-bar> header.
  brand: {
    name: "Wheels of Tim",
    link: "/",
    show: true,
    // Hostnames (e.g. "49thstateproperties.com") where the header bar should be hidden.
    hideOnHosts: [],
  },

  // Links shown in the <wot-bar> header switcher.
  apps: [
    { name: "Vote", href: "/vote" },
    { name: "Utilities", href: "/utilities" },
    { name: "Trash", href: "/trash" },
    { name: "Apps", href: "/apps/" },
    { name: "Home", href: "/" },
  ],

  // Official pages the weekly check reads. Nothing here needs an API key.
  sources: {
    akHouse: "https://akleg.gov/house.php",
    akSenate: "https://akleg.gov/senate.php",
    moaGis: "https://services2.arcgis.com/Ce3DhLRthdwbHlfF/arcgis/rest/services/AssemblyDistrict_Links/FeatureServer/0/query?where=1%3D1&outFields=ASSEMBLY_SECTION,SEAT1,SEAT2,INCUMBENT1,INCUMBENT2&returnGeometry=false&f=json",
    moaCatalogue: "https://www.muni.org/_includes_/published/catalogue.json",
    moaBase: "https://www.muni.org",
    msbAssembly: "https://www.matsugov.us/assembly",
    governor: "https://gov.alaska.gov/",
  },

  // Weekly refresh safety limits.
  // Outside a new Legislature, no more than this many legislators may change names in one run.
  maxLegislatorChanges: 5,
  // Anchorage Assembly: most seats that may change names in one run.
  maxMoaChanges: 4,
  // The page says "could not re-verify" when the last good check is older than this.
  staleAfterDays: 21,

  // Optional anonymous weekly "hello" to the author's collector: app name, version and the
  // hostname this copy runs on. Never addresses, searches or visitor data.
  // Set telemetry: false to turn it off completely.
  telemetry: true,
  telemetryUrl: "https://wheelsoftim.com/hello",
};
