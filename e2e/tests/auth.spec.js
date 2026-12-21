// Browser tests for login redirects and the Settings page.
// Test framework imports
const { test, expect } = require("@playwright/test");

// Test helper imports
const { setup, continueAsGuest } = require("./helpers");

// ===== Setup =====
test.beforeEach(async ({ page }) => setup(page));

// ===== Tests: login and settings =====
test("a visitor who is not logged in is sent to the login page", async ({ page }) => {
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/login$/);
});

test("a guest only gets Sign up and Log in on the settings page", async ({ page }) => {
  await continueAsGuest(page);
  await page.getByRole("link", { name: "Settings" }).click();

  await expect(page.getByRole("button", { name: "Sign up" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("a real user sees their username and can sign out", async ({ page }) => {
  await page.goto("/login");
  await page.getByPlaceholder("you@example.com").fill("waiter@example.com");
  await page.locator('input[type="password"]').fill("secret123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Settings" }).click();

  await expect(page.getByText("waiter", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
