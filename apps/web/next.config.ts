import path from "node:path";
import type { NextConfig } from "next";

/**
 * Raiz do monorepo. O Turbopack só resolve arquivos dentro da raiz,
 * então ela precisa englobar `apps/web` e `packages/*`.
 */
const raizMonorepo = path.join(__dirname, "..", "..");

const nextConfig: NextConfig = {
  // @finnapp/shared é publicado como TypeScript puro (sem build): o Next transpila.
  // "api" também: em produção o Express roda dentro do Next (src/pages/api).
  transpilePackages: ["@finnapp/shared", "api"],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    root: raizMonorepo,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
