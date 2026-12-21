// Browser tests for playing a round and viewing a menu.
// Test framework imports
const { test, expect } = require("@playwright/test");

// Test helper imports
const { setup, continueAsGuest, startOrder, serve } = require("./helpers");

// ===== Setup =====
test.beforeEach(async ({ page }) => {
  await setup(page);
  await continueAsGuest(page);
});

// ===== Tests: game and menu =====
test("serving every item correctly gets thanks and a 100% result", async ({ page }) => {
  const order = await startOrder(page);

  for (const [index, { qty, item }] of order.entries()) {
    await expect(page.getByText("Customer ordered")).toHaveCount(0); // no results mid-round
    await serve(page, `${qty}x ${item}`);
    await expect(page.getByText("Thank you!")).toBeVisible();
    if (index < order.length - 1) await expect(page.getByPlaceholder(/Type one item/)).toBeEnabled();
  }

  await expect(page.getByText("Great job!")).toBeVisible();
  await expect(page.getByText("100%").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Next customer" })).toBeVisible();
});

test("serving the wrong dish gets a complaint", async ({ page }) => {
  await startOrder(page);
  await serve(page, "1x pizza");
  await expect(page.getByText("That's not what I want to order.")).toBeVisible();
});

test("level 2: too slow and the customer leaves", async ({ page }) => {
  await startOrder(page, "Level 2");
  await expect(page.getByRole("timer")).toBeVisible();

  await expect(page.getByText("You are so late!")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Too slow — the customer left!")).toBeVisible();
  await expect(page.getByText("Missed").first()).toBeVisible();
});

test("the menu page lists the restaurant's dishes", async ({ page }) => {
  await page.getByRole("link", { name: "Menu" }).click();
  await page.locator("select").first().selectOption({ label: "Test Cafe" });
  await expect(page.getByRole("cell", { name: "chicken karaage" })).toBeVisible();
});
