// Fakes for the two things the tests must not depend on: Supabase login and the browser voice.
const SUPABASE = "http://fake-supabase.test";

const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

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

async function setup(page) {
  // A silent voice that "speaks" for a short moment, so tests are quick and predictable.
  await page.addInitScript(() => {
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
    };
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => [],
        addEventListener() {},
        removeEventListener() {},
        cancel() {},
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
    const json = (body) => route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(body) });

    if (url.pathname === "/auth/v1/signup") return json(session({ ...baseUser, is_anonymous: true }));
    if (url.pathname === "/auth/v1/token") {
      return json(session({ ...baseUser, email: "waiter@example.com", is_anonymous: false }));
    }
    if (url.pathname === "/auth/v1/logout") return route.fulfill({ status: 204, headers: cors });
    return route.fulfill({ status: 404, headers: cors, body: "not faked" });
  });
}

async function continueAsGuest(page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as Guest" }).click();
  await page.getByText("Simulation Panel").waitFor();
}

// Picks the test restaurant, starts an order and returns what the customer ordered.
async function startOrder(page, level = "Level 1") {
  await page.getByRole("radio", { name: new RegExp(level) }).click();
  await page.locator("select").selectOption({ label: "Test Cafe" });
  const response = page.waitForResponse((r) => /\/orders\/\d+\?/.test(r.url()) && r.request().method() === "GET");
  await page.getByRole("button", { name: "Start order" }).click();
  return (await (await response).json()).answers;
}

async function serve(page, text) {
  const input = page.getByPlaceholder(/Type one item/);
  await input.fill(text);
  await input.press("Enter");
}

module.exports = { setup, continueAsGuest, startOrder, serve };
