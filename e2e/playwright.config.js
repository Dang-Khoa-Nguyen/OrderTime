// Browser test settings: starts the fake-backed backend and the built frontend, then runs Chromium.
// Test framework imports
const { defineConfig, devices } = require("@playwright/test");

// Node imports
const path = require("path");
const fs = require("fs");

// Use the project's virtualenv if there is one, otherwise whatever "python" is (CI).
const venvPython = [
  path.join(__dirname, "..", ".venv", "Scripts", "python.exe"),
  path.join(__dirname, "..", ".venv", "bin", "python"),
].find((p) => fs.existsSync(p));
const python = process.env.PYTHON || (venvPython ? `"${venvPython}"` : "python");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  workers: 1, // the fake database is shared by all tests
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:3100", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: `${python} -m tests.e2e_server`,
      cwd: "../backend",
      url: "http://127.0.0.1:8100/orders/",
      reuseExistingServer: false,
    },
    { command: "npx serve -s .app -l 3100 --no-clipboard", url: "http://localhost:3100", reuseExistingServer: false },
  ],
});
