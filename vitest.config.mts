import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      // `server-only` throws outside a React Server environment; tests import server modules directly.
      "server-only": new URL(
        "./tests/unit/server-only-stub.ts",
        import.meta.url,
      ).pathname,
    },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
