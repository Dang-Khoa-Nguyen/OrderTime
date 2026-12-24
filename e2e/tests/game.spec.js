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
test("serving every item correctly gets thanks and a full result", async ({ page }) => {
  const order = await startOrder(page);
  await expect(page.getByText("items right")).toHaveCount(0); // no results mid-round

  for (const [index, { qty, item }] of order.entries()) {
    await serve(page, `${qty}x ${item}`);
    await expect(page.getByText("Thank you!")).toBeVisible();
    await expect(page.getByText("items right")).toHaveCount(0);
    if (index < order.length - 1) await expect(page.getByLabel("Type one item")).toBeEnabled();
  }

  await expect(page.getByText(`${order.length} of ${order.length} items right`)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: "Next customer" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Change menu or level" })).toBeVisible();
});

test("serving the wrong dish gets a complaint", async ({ page }) => {
  await startOrder(page);
  await serve(page, "1x pizza");
  // Every customer complains in their own words (an angry one shouts), but all say "not what I".
  await expect(page.getByText(/not what I/i)).toBeVisible();
});

test("level 2: too slow and the customer leaves", async ({ page }) => {
  await startOrder(page, "Level 2");
  await expect(page.getByRole("timer")).toBeVisible({ timeout: 10_000 });

  await expect(page.getByText("stormed off because you ran out of time")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("0 of")).toBeVisible();
  await expect(page.getByText("Missed").first()).toBeVisible();
});

test("the menus page lists a demo menu's dishes and can play it", async ({ page }) => {
  await page.getByRole("link", { name: "Menus" }).click();
  await page.getByRole("button", { name: "Test Cafe" }).click();
  await expect(page.getByRole("rowheader", { name: "chicken karaage" })).toBeVisible();

  await page.getByRole("link", { name: "Play this menu" }).click();
  await expect(page.getByLabel("Restaurant menu")).toHaveValue("1");
});
