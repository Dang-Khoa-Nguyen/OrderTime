// Builds the frontend for the browser tests with fake settings.
// These values replace the ones in frontend/.env, so the test build can never talk to the real Supabase project.
// Node imports
const { execSync } = require("child_process");
const path = require("path");

execSync("npx react-scripts build", {
  cwd: path.join(__dirname, "..", "frontend"),
  stdio: "inherit",
  env: {
    ...process.env,
    REACT_APP_API_URL: "http://localhost:8100",
    REACT_APP_SUPABASE_URL: "http://fake-supabase.test",
    REACT_APP_SUPABASE_ANON_KEY: "fake-anon-key",
    BUILD_PATH: path.join(__dirname, ".app"),
  },
});
