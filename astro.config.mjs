import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// Static output, no adapter. React only loads for the interactive islands.
// Zero third-party requests at runtime: the font is self-hosted via @fontsource.
export default defineConfig({
  site: "https://www.harryyu.dev",
  output: "static",
  integrations: [react()],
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
