// @ts-check

import { defineConfig, fontProviders } from "astro/config";

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://itsihnatiev.github.io",

  integrations: [sitemap()],

  fonts: [
    {
      provider: fontProviders.google(),
      name: "Inter",
      cssVariable: "--font-inter",
      weights: ["100 900"],
      styles: ["normal"],
    },
  ],

  vite: {
    plugins: [tailwindcss()],

    build: {
      chunkSizeWarningLimit: 600,
    },
  },
});
