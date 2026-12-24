// Browser tests for login redirects and the account area in the header.

// Test framework imports
const { test, expect } = require("@playwright/test");

// Test helper imports
const { setup, continueAsGuest } = require("./helpers");

// ===== Setup =====
test.beforeEach(async ({ page }) => setup(page));

// ===== Tests: login and account link =====
test("a visitor who is not logged in is sent to the welcome page", async ({ page }) => {
  await page.goto("/menus");
  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByRole("heading", { name: "Practise taking orders before your first shift" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Menus" })).toHaveCount(0); // no header here
});

test("old addresses still work", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveURL(/\/welcome$/);
  await continueAsGuest(page);
  await page.goto("/menu");
  await expect(page).toHaveURL(/\/menus$/);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/$/);
});

test("a guest sees the Guest label with Log in and Sign up, not Sign out", async ({ page }) => {
  await continueAsGuest(page);

  await expect(page.getByRole("banner").getByText("Guest", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign up" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("Sign up opens the account form", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByRole("dialog", { name: "Create account" })).toBeVisible();
});

test("a guest can sign in to an existing account from the header", async ({ page }) => {
  await continueAsGuest(page);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Email").fill("waiter@example.com");
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Sign in", exact: true }).last().click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("a real user can sign out from the header", async ({ page }) => {
  await page.goto("/welcome");
  await page.getByRole("button", { name: "Sign in", exact: true }).click(); // switch the form from sign-up to sign-in
  await page.getByLabel("Email").fill("waiter@example.com");
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Sign in", exact: true }).last().click();
  await expect(page.getByRole("button", { name: "Sign up" })).toHaveCount(0);
  await expect(page.getByTestId("account-name")).toHaveText("waiter");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/welcome$/);
});

// ===== Tests: phone menu =====
test("on a phone, Play, Menus and the account buttons are in a menu that opens on the right", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await continueAsGuest(page);
  await expect(page.getByRole("link", { name: "Menus" })).toBeHidden();

  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  // Once it has slid in, it sits against the right edge and covers about half the screen.
  await expect.poll(async () => { const b = await menu.boundingBox(); return Math.round(b.x + b.width); }).toBe(390);
  const box = await menu.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(195);
  expect(box.width).toBeLessThan(300);
  await expect(menu.getByRole("button", { name: "Sign up" })).toBeVisible();

  await menu.getByRole("link", { name: "Menus" }).click();
  await expect(page).toHaveURL(/\/menus$/);
  await expect(menu).toHaveCount(0); // closes after choosing a page

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0);
});
