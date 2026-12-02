import { defineConfig, devices } from "@playwright/test";

const PORT = 3217; // 3100 is taken by another local project

export default defineConfig({
  testDir: "tests/e2e",
  webServer: {
    command: `npm run dev -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false, // never test against a foreign server that happens to hold the port
    timeout: 120_000,
  },
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${PORT}`, viewport: { width: 430, height: 900 } },
});
