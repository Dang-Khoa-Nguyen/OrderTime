// The menu categories with their labels and badge colours. Must match backend/helpers/category_types.py
export type CategoryType = "food" | "drink" | "dessert";

export const CATEGORY_TYPES: readonly CategoryType[] = ["food", "drink", "dessert"];

// ===== Checks =====
// True if the text is one of the known categories.
export function isCategoryType(value: string): value is CategoryType {
  return (CATEGORY_TYPES as readonly string[]).includes(value);
}

export const CATEGORY_LABELS: Record<CategoryType, string> = {
  food: "Food",
  drink: "Drink",
  dessert: "Dessert",
};
