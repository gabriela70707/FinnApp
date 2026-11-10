/**
 * Build de produção da API (gera dist/server.mjs).
 * O pacote @finnapp/shared é TypeScript puro, então é EMBUTIDO no bundle;
 * as demais dependências (express, supabase...) ficam em node_modules.
 */
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/server.ts"],
  format: "esm",
  platform: "node",
  target: "node22",
  outDir: "dist",
  clean: true,
  deps: {
    alwaysBundle: ["@finnapp/shared"],
  },
});
