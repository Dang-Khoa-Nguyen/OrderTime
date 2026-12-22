// Browser tests for login redirects and the account link in the header.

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

test("a guest sees a save-my-progress link, not Sign out", async ({ page }) => {
  await continueAsGuest(page);

  await expect(page.getByRole("button", { name: "Guest: save my progress" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("the save-my-progress link opens the account form", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("button", { name: "Guest: save my progress" }).click();

  await expect(page.getByRole("dialog", { name: "Create account" })).toBeVisible();
});

test("a guest can sign in to an existing account from the header", async ({ page }) => {
  await continueAsGuest(page);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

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
  await expect(page.getByRole("button", { name: "Guest: save my progress" })).toHaveCount(0);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/welcome$/);
});
