import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { pathForView, validDetailId } from "./src/lib/navigation/routes.ts";
import { fileURLToPath } from "node:url";

// Retired routes stay as entrypoints so old links reach the current views.
const staticRoutes = ["spieltag", "ligatabelle", "wertungen", "tabelle", "spieler", "mannschaften", "spiel", "historie", "topspieler", "fantasy-team", "ueber", "daten-methodik", "quellen", "faq"];

function staticRouteEntrypoints() {
  return {
    name: "static-route-entrypoints",
    apply: "build" as const,
    async closeBundle() {
      const outputDirectory = fileURLToPath(new URL("./dist", import.meta.url));
      const index = `${outputDirectory}/index.html`;
      // GitHub Pages needs a physical index for each detail URL on reload.
      const routes = new Set(staticRoutes);
      const catalog = JSON.parse(await readFile(`${outputDirectory}/data/catalog.json`, "utf8"));
      for (const entry of catalog.seasons) {
        if (!validDetailId(entry.id)) throw new Error("Ungültige Saison-ID");
        const season = JSON.parse(await readFile(`${outputDirectory}/data/seasons/${entry.id}.json`, "utf8"));
        for (const [kind, records] of [["team", season.teams], ["player", season.players], ["match", season.matches]] as const) {
          for (const { id } of records) {
            if (!validDetailId(id)) throw new Error(`Ungültige ID für ${kind}`);
            routes.add(`${pathForView(kind).slice(1)}/${id}`);
          }
        }
      }
      for (const route of routes) {
        const routeDirectory = `${outputDirectory}/${route}`;
        await mkdir(routeDirectory, { recursive: true });
        await copyFile(index, `${routeDirectory}/index.html`);
      }
      await copyFile(index, `${outputDirectory}/404.html`);
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), staticRouteEntrypoints()],
  // A linked fun-ui (file: dependency) has its own node_modules/react; two copies break hooks.
  resolve: { dedupe: ["react", "react-dom"] },
  server: {
    port: 5173,
  },
});
