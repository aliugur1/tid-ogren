import { defineConfig, devices } from "@playwright/test";

const PORT = 3217; // 3100 is taken by another local project

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000, // a full lesson plays through in these tests
  webServer: {
    command: `npm run dev -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_PUBLIC_E2E: "1" }, // exposes right answers to the tests; never set in production
    reuseExistingServer: false, // never test against a foreign server that happens to hold the port
    timeout: 120_000,
  },
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${PORT}`, viewport: { width: 430, height: 900 } },
});
