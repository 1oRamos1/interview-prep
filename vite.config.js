import { defineConfig } from "vite";

// base: "./" so the built app works from any sub-path (GitHub Pages, a file server, etc.)
export default defineConfig({
  base: "./",
  build: { target: "es2022", chunkSizeWarningLimit: 2000 },
});
