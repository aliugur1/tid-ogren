import { defineConfig } from "vitest/config";

// e2e specs belong to Playwright, not Vitest
export default defineConfig({ test: { include: ["src/**/*.test.ts"] } });
