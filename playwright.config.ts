import { defineConfig, devices } from "@playwright/test";
import { API_URL, APP_URL, SOCKET_URL } from "./e2e/urls";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  forbidOnly: isCI,
  fullyParallel: true,
  reporter: isCI ? [["github"], ["list"]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: APP_URL,
    // Requests made by a service worker would bypass the mocked API.
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm run build && pnpm run serve",
    url: APP_URL,
    timeout: 180_000,
    // Reusing a running server would test an old build, or one that uses a
    // real backend.
    reuseExistingServer: false,
    stdout: "pipe",
    // These override .env. Nothing listens on the API address, so a request
    // that is not mocked can never reach a real backend.
    env: {
      VITE_BACKEND_URL: API_URL,
      VITE_SOCKET_URL: SOCKET_URL,
      VITE_STUDIO_URL: "http://localhost:4174",
      // The app does not start without these. They belong to no real project.
      VITE_BUGSNAG_API_KEY: "1".repeat(32),
      VITE_GA_MEASUREMENT_ID: "G-SMOKETEST",
      VITE_GTM_ID: "GTM-SMOKETEST",
    },
  },
});
