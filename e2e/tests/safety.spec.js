// Browser tests: guests cannot use AI upload, and costly or destructive actions ask first.
// Test framework imports
const { test, expect } = require("@playwright/test");

// Test helper imports
const { setup, continueAsGuest } = require("./helpers");

// ===== Setup =====
test.beforeEach(async ({ page }) => setup(page));

// ===== Helpers =====
// Adds a restaurant with the "New restaurant" box and waits until it is open.
async function createRestaurant(page, name) {
  await page.getByLabel("New restaurant").fill(name);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

// Logs in as the fake real user and waits for the Play page.
async function signIn(page) {
  await page.goto("/welcome");
  await page.getByRole("button", { name: "Sign in", exact: true }).click(); // switch the form from sign-up to sign-in
  await page.getByLabel("Email").fill("waiter@example.com");
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Sign in", exact: true }).last().click();
  await page.getByRole("button", { name: "Start order" }).waitFor();
}

// ===== Tests: safety =====
test("a guest has no AI upload option", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await createRestaurant(page, "Guest Grill");

  await expect(page.getByText("AI menu upload is for signed-up users")).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
});

test("uploading asks to confirm, and Cancel sends nothing", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await createRestaurant(page, "Upload Test");
  await expect(page.getByText("2 of 2 AI uploads left")).toBeVisible();

  const uploads = [];
  page.on("request", (r) => r.method() === "POST" && r.url().includes(":8100/orders/") && uploads.push(r.url()));
  await page.locator('input[type="file"]').setInputFiles({ name: "menu.png", mimeType: "image/png", buffer: Buffer.from("x") });

  const dialog = page.getByRole("dialog", { name: "Use 1 of your 2 uploads?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("menu.png")).toBeVisible();

  // Tab stays inside the dialog.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.locator(":focus")).toHaveCount(1);

  // Escape closes it and nothing is sent.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(uploads).toEqual([]);
});

test("deleting a restaurant asks to confirm, and Cancel keeps it", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await createRestaurant(page, "Doomed Diner");

  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    dialog.dismiss();
  });
  await page.getByRole("button", { name: "Delete restaurant" }).click();

  expect(question).toContain('Delete "Doomed Diner"');
  await expect(page.getByRole("heading", { name: "Doomed Diner" })).toBeVisible();
});

test("demo menus are read only", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await page.getByRole("button", { name: "Test Cafe" }).click();
  await expect(page.getByRole("cell", { name: "Food" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete restaurant" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Edit / })).toHaveCount(0);
  await expect(page.getByLabel("Item name")).toHaveCount(0);
});

test("items can be added, edited and deleted on your own menu", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await createRestaurant(page, "Item Shop");

  await page.getByLabel("Item name").fill("Flat white");
  await page.getByLabel("Price ($)").fill("5.00");
  await page.getByRole("button", { name: "Add item" }).click();
  await expect(page.getByRole("rowheader", { name: "Flat white" })).toBeVisible();

  await page.getByRole("button", { name: "Edit Flat white" }).click();
  await page.getByLabel("Item name").fill("Long black");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("rowheader", { name: "Long black" })).toBeVisible();

  await page.getByRole("button", { name: "Delete Long black" }).click();
  await expect(page.getByRole("rowheader", { name: "Long black" })).toHaveCount(0);
});

test("slow saves show a loading state for restaurants and items", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();

  // Make the server slow so the loading state can be seen.
  await page.route("**/orders/0", async (route) => {
    await new Promise((r) => setTimeout(r, 1200));
    await route.continue();
  });
  await page.getByLabel("New restaurant").fill("Slow Diner");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: "Adding…" })).toBeDisabled();
  await expect(page.getByText("Slow Diner (adding…)")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Slow Diner" })).toBeVisible();

  await page.route("**/orders/add_item", async (route) => {
    await new Promise((r) => setTimeout(r, 1200));
    await route.continue();
  });
  await page.getByLabel("Item name").fill("Slow soup");
  await page.getByLabel("Price ($)").fill("6");
  await page.getByRole("button", { name: "Add item" }).click();
  await expect(page.getByRole("button", { name: "Adding…" })).toBeDisabled();
  await expect(page.getByRole("status").filter({ hasText: "Adding…" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Slow soup" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add item" })).toBeEnabled();
});

// ===== Tests: menu cache =====
test("a menu already opened is not fetched again when you come back to it", async ({ page }) => {
  const fetched = [];
  page.on("request", (r) => {
    const m = r.url().match(/\/orders\/get_items\/(\d+)/);
    if (m) fetched.push(m[1]);
  });
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Menus" }).click();
  await page.getByRole("button", { name: "Test Cafe" }).click();
  await expect(page.getByRole("rowheader", { name: "chicken karaage" })).toBeVisible();

  await createRestaurant(page, "Cache Corner");
  await page.getByRole("button", { name: "Test Cafe" }).click();
  await expect(page.getByRole("rowheader", { name: "chicken karaage" })).toBeVisible();
  await page.getByRole("link", { name: "Play", exact: true }).click();
  await page.getByRole("link", { name: "Menus" }).click();
  await page.getByRole("button", { name: "Test Cafe" }).click();
  await expect(page.getByRole("rowheader", { name: "chicken karaage" })).toBeVisible();

  const testCafeLoads = fetched.filter((id) => id === "1").length;
  expect(testCafeLoads).toBe(1);
});
