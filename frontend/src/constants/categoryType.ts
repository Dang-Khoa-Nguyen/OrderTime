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

export const CATEGORY_BADGE_STYLES: Record<CategoryType, string> = {
  food: "bg-blue-900 text-blue-300",
  drink: "bg-green-900 text-green-300",
  dessert: "bg-pink-900 text-pink-300",
};

const DEFAULT_BADGE_STYLE = "bg-gray-700 text-gray-300";

// Returns the badge colours for a category, or grey for an unknown one.
export function categoryBadgeStyle(value: string): string {
  return isCategoryType(value) ? CATEGORY_BADGE_STYLES[value] : DEFAULT_BADGE_STYLE;
}
