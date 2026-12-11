import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: { NODE_ENV: "test" },
    // Integration tests share one real MongoDB test database, so files run one at a time.
    fileParallelism: false,
    // Test files share no mutable state (each builds its own app and clock, and the
    // database is cleared before every test), so they can reuse one module context.
    // This avoids re-importing the app and reconnecting to MongoDB for every file,
    // which cut the suite from ~80s to ~9s.
    isolate: false,
    // The first run against a fresh database creates collections and unique indexes,
    // which can take longer than the 10s default (notably in CI).
    hookTimeout: 30_000,
    setupFiles: ["tests/helpers/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/server.ts"],
      reporter: ["text", "text-summary", "html"],
    },
  },
});
