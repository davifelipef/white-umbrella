// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://davifelipef.github.io",

  

  base: "/white-umbrella",

  integrations: [mdx(), sitemap({
  filter: (page) =>
    !new URL(page).pathname.replace(/\/$/, "").endsWith("/busca"),
}),],

  build: {
    inlineStylesheets: "always",
  },
});