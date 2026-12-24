// In-memory cache of restaurant menus, so a menu already loaded is not fetched from the database again.
// It lives until the browser tab is reloaded, and is cleared when someone signs in or out.

// API imports
import { fetchRestaurantMenu } from "../api/Restaurant";

// The cached menus: one entry per restaurant, such as [{ menuId: 19, items: [...] }, { menuId: 20, items: [...] }].
let entries = [];

// ===== Reading and writing the list =====
// Returns the cached items of this menu, or null if it is not in the list.
export function getCachedMenu(menuId) {
  const entry = entries.find((e) => e.menuId === Number(menuId));
  return entry ? entry.items : null;
}

// Puts a menu's items in the list, replacing any older copy of the same menu.
export function saveMenu(menuId, items) {
  const id = Number(menuId);
  entries = [...entries.filter((e) => e.menuId !== id), { menuId: id, items }];
}

// Removes one menu from the list, so the next load asks the database again.
export function forgetMenu(menuId) {
  entries = entries.filter((e) => e.menuId !== Number(menuId));
}

// Empties the whole list (used when a different user signs in or out).
export function clearMenuCache() {
  entries = [];
}

// ===== Loading =====
// Returns a menu's items: from the list if it is there, otherwise from the database, which is then added to the list.
// With `fresh` the list is skipped and refreshed, for use right after the menu was changed. Failed loads are not cached.
export async function loadMenu(menuId, { fresh = false } = {}) {
  if (!fresh) {
    const cached = getCachedMenu(menuId);
    if (cached) return cached;
  }
  const items = (await fetchRestaurantMenu(menuId)) ?? [];
  saveMenu(menuId, items);
  return items;
}
