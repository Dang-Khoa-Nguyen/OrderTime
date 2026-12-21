// Browser tests: guests cannot use AI upload, and costly or destructive actions ask first.
// Test framework imports
const { test, expect } = require("@playwright/test");

// Test helper imports
const { setup, continueAsGuest } = require("./helpers");

// ===== Setup =====
test.beforeEach(async ({ page }) => setup(page));

// ===== Helpers =====
// Logs in as the fake real user and waits for the simulator.
async function signIn(page) {
  await page.goto("/login");
  await page.getByPlaceholder("you@example.com").fill("waiter@example.com");
  await page.locator('input[type="password"]').fill("secret123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByText("Simulation Panel").waitFor();
}

// ===== Tests: safety =====
test("a guest has no AI upload option", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Create restaurant" }).click();

  await expect(page.getByText("AI menu upload is for signed-up users")).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
});

test("uploading asks to confirm, and Cancel sends nothing", async ({ page }) => {
  const uploads = [];
  page.on("request", (r) => r.method() === "POST" && r.url().includes(":8100/orders/") && uploads.push(r.url()));
  await signIn(page);
  await page.getByRole("link", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Create restaurant" }).click();
  await expect(page.getByText("2 of 2 AI uploads left")).toBeVisible();

  const form = page.locator("form");
  await form.locator("select").selectOption("0");
  await form.locator('input[type="text"]').fill("Upload Test");
  await form.locator('input[type="file"]').setInputFiles({ name: "menu.png", mimeType: "image/png", buffer: Buffer.from("x") });

  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    dialog.dismiss();
  });
  await form.getByRole("button", { name: "Save" }).click();

  expect(question).toContain("This will use one");
  expect(uploads).toEqual([]);
});

test("deleting a restaurant asks to confirm, and Cancel keeps it", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menu" }).click();
  await page.locator("select").first().selectOption({ label: "Test Cafe" });

  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    dialog.dismiss();
  });
  await page.getByRole("button", { name: "Delete restaurant" }).click();

  expect(question).toContain('Delete "Test Cafe"');
  await expect(page.getByRole("cell", { name: "chicken karaage" })).toBeVisible();
});
