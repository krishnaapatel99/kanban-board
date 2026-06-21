import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./src/tests/e2e",
  timeout: 30 * 1000,
  fullyParallel: false,
  use: {
    headless: true,
    baseURL: "http://localhost:3010",
    viewport: { width: 1300, height: 720 },
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
  webServer: [
    {
      command: "node ../backend/start-e2e-5010.js",
      port: 5010,
      reuseExistingServer: false,
      timeout: 60 * 1000,
    },
    {
      command: "node start-e2e-preview.js",
      port: 3010,
      reuseExistingServer: false,
      timeout: 60 * 1000,
    },
  ],
});
