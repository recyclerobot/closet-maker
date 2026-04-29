/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the site from /<repo-name>/ unless a CNAME (custom domain) is present.
// Setting base to './' produces relative asset URLs that work in BOTH cases.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    sourcemap: true,
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
