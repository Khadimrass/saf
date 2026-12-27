import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Précharge les polices du haut de page : sans cela, le titre change de forme juste après son apparition. */
const polices: Plugin = {
  name: "polices",
  transformIndexHtml: {
    order: "post",
    handler: (_html, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((f) => /(sansita-latin-800|figtree-latin-400)-normal.*\.woff2$/.test(f))
        .map((f) => ({ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: true }, injectTo: "head" as const })),
  },
};

export default defineConfig({
  plugins: [react(), polices],
  // La 3D (three.js) est chargée à part, après l'affichage de la page
  build: { chunkSizeWarningLimit: 700 },
  // En développement, l'API Python tourne à côté (uvicorn sur le port 8000)
  server: { proxy: { "/api": "http://localhost:8000" } },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test/preparer.ts"], css: false },
});
