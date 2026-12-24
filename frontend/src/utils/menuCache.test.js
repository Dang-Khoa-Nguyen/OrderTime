// Tests for the menu cache: a menu is fetched once, then served from the list until it is refreshed or forgotten.

// Code under test and the request it wraps
import { loadMenu, getCachedMenu, forgetMenu, clearMenuCache, saveMenu } from "./menuCache";
import { fetchRestaurantMenu } from "../api/Restaurant";

// ===== Fakes =====
// The backend is replaced, so the test can count how often the database is asked.
jest.mock("../api/Restaurant", () => ({ fetchRestaurantMenu: jest.fn() }));

beforeEach(() => {
  clearMenuCache();
  fetchRestaurantMenu.mockReset();
  fetchRestaurantMenu.mockImplementation(async (id) => [{ id: 1, name: `dish of ${id}` }]);
});

// ===== Tests =====
test("a menu is fetched once, then comes from the list", async () => {
  expect(getCachedMenu(19)).toBeNull();
  const first = await loadMenu(19);
  const second = await loadMenu("19"); // ids from a dropdown are strings
  expect(second).toBe(first);
  expect(fetchRestaurantMenu).toHaveBeenCalledTimes(1);
});

test("each menu has its own entry", async () => {
  await loadMenu(19);
  await loadMenu(20);
  expect(getCachedMenu(19)[0].name).toBe("dish of 19");
  expect(getCachedMenu(20)[0].name).toBe("dish of 20");
  expect(fetchRestaurantMenu).toHaveBeenCalledTimes(2);
});

test("fresh asks the database again and replaces the old copy", async () => {
  await loadMenu(19);
  fetchRestaurantMenu.mockResolvedValue([{ id: 2, name: "new dish" }]);
  await loadMenu(19, { fresh: true });
  expect(getCachedMenu(19)).toEqual([{ id: 2, name: "new dish" }]);
  expect(fetchRestaurantMenu).toHaveBeenCalledTimes(2);
});

test("forgetting one menu or clearing all makes the next load ask the database", async () => {
  saveMenu(19, []);
  saveMenu(20, []);
  forgetMenu(19);
  expect(getCachedMenu(19)).toBeNull();
  expect(getCachedMenu(20)).toEqual([]);
  clearMenuCache();
  expect(getCachedMenu(20)).toBeNull();
});

test("a failed load is not cached", async () => {
  fetchRestaurantMenu.mockRejectedValueOnce(new Error("offline"));
  await expect(loadMenu(19)).rejects.toThrow("offline");
  expect(getCachedMenu(19)).toBeNull();
  await loadMenu(19);
  expect(fetchRestaurantMenu).toHaveBeenCalledTimes(2);
});
