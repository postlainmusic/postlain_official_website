import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://postlain.com",
  output: "static",
  trailingSlash: "always",
  integrations: [react()],
  build: {
    assets: "_astro",
    inlineStylesheets: "auto"
  },
  vite: {
    build: {
      assetsInlineLimit: 4096
    }
  }
});
