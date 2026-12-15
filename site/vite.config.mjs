// Docs site: a live gallery of the catalog with @remotion/player.
//   npm run site:dev     → http://localhost:5173
//   npm run site:build   → site/dist (CLAPY_BASE=/clapy/ for GitHub Pages)
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  base: process.env.CLAPY_BASE ?? "/",
  // Fonts, sound effects and the demo beat come from the repo's public folder.
  publicDir: path.resolve(here, "../public"),
  plugins: [react()],
  server: { fs: { allow: [path.resolve(here, "..")] } },
  build: {
    outDir: path.resolve(here, "dist"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
  },
});
