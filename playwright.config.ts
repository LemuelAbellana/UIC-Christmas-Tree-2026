import { defineConfig } from "@playwright/test";
import { testDatabaseUrl } from "./e2e/database";

const PORT = 3126;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/setup.ts",
  // Files run side by side; tests inside one file run in order. Ornaments, goals and
  // "I was there" each live in one file, so no test changes a count another one is reading.
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    reducedMotion: "reduce", // skips the 3D moments; the "full motion" tests turn it off
    trace: "retain-on-failure",
  },
  // Uses the build that already exists. Refuses to start if something else is on the port.
  webServer: {
    command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
    url: `http://localhost:${PORT}/people`,
    reuseExistingServer: false,
    // A value set here wins over the one in .env files.
    env: { DATABASE_URL: testDatabaseUrl() },
  },
});
