// Shared browser-test helpers that fake Supabase login and the browser voice.
const SUPABASE = "http://fake-supabase.test";

// ===== Fake login =====
// Encodes an object as base64url, as used inside a login token.
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

// Builds a fake Supabase session for the user.
function session(user) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return {
    access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp })}.sig`,
    refresh_token: "fake-refresh",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    user,
  };
}

const baseUser = { id: "e2e-user", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };

// ===== Fake services =====
// Replaces the browser voice with a silent quick one and answers Supabase login calls.
async function setup(page) {
  await page.addInitScript(() => {
    // Stand-in utterance that only keeps the text.
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
    };
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        // No voices are installed.
        getVoices: () => [],
        // Voice list changes are ignored.
        addEventListener() {},
        // Nothing was registered, so there is nothing to remove.
        removeEventListener() {},
        // Stopping does nothing in this stand-in.
        cancel() {},
        // "Speaks" for a short moment by firing start and end events.
        speak(u) {
          setTimeout(() => u.onstart && u.onstart(), 20);
          setTimeout(() => u.onend && u.onend(), 200);
        },
      },
    });
  });

  await page.route(`${SUPABASE}/**`, async (route) => {
    const request = route.request();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    const url = new URL(request.url());
    // Replies to the request with JSON.
    const json = (body) => route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(body) });

    if (url.pathname === "/auth/v1/signup") return json(session({ ...baseUser, is_anonymous: true }));
    if (url.pathname === "/auth/v1/token") {
      return json(session({ ...baseUser, email: "waiter@example.com", is_anonymous: false }));
    }
    if (url.pathname === "/auth/v1/logout") return route.fulfill({ status: 204, headers: cors });
    return route.fulfill({ status: 404, headers: cors, body: "not faked" });
  });
}

// ===== Player actions =====
// Logs in as a guest and waits for the Play page.
async function continueAsGuest(page) {
  await page.goto("/welcome");
  await page.getByRole("button", { name: "Continue as a guest" }).click();
  await page.getByRole("button", { name: "Start order" }).waitFor();
}

// Picks the test restaurant, starts an order and returns what the customer ordered.
async function startOrder(page, level = "Level 1") {
  await page.getByRole("radio", { name: new RegExp(level) }).click();
  await page.getByLabel("Restaurant menu").selectOption({ label: "Test Cafe" });
  const response = page.waitForResponse((r) => /\/orders\/\d+\?/.test(r.url()) && r.request().method() === "GET");
  await page.getByRole("button", { name: "Start order" }).click();
  return (await (await response).json()).answers;
}

// Types one item and presses Enter.
async function serve(page, text) {
  const input = page.getByLabel("Type one item");
  await input.fill(text);
  await input.press("Enter");
}

module.exports = { setup, continueAsGuest, startOrder, serve };
