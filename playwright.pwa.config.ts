import { defineConfig, devices } from "@playwright/test";

const PORT = 3218; // production build; the service worker only registers outside `next dev`

export default defineConfig({
  testDir: "tests/pwa",
  timeout: 90_000,
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
  },
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${PORT}`, viewport: { width: 430, height: 900 } },
});
