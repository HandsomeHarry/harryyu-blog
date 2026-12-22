import { defineConfig } from "astro/config";

// Static output, no adapter, no client frameworks.
// Zero third-party requests at runtime: the font is self-hosted via @fontsource.
export default defineConfig({
  site: "https://www.harryyu.dev",
  output: "static",
  // Pages from the previous version of the site, so old links still land.
  redirects: {
    "/work/diy-perks-china": "/#also",
    "/work/keyboard-computer": "/#also",
    "/work/steam-machine": "/#also",
    "/work/carplay-housing": "/garage",
    "/garage/carplay-housing": "/garage",
    "/garage/radio-swap": "/garage",
    "/garage/shifter-rebuild": "/garage",
  },
});
