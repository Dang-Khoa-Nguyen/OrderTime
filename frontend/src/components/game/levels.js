// The game's difficulty levels and a lookup for them.
// secondsPerItem: time to serve each item (null = no timer).
// minItems/maxItems: how many different dishes the customer orders
// (capped by how many items the restaurant's menu has).
// typeAhead: the player can type and serve while the customer is still talking, without waiting for reactions.
export const LEVELS = [
  { id: 1, name: "Level 1", description: "No timer, up to 3 items", secondsPerItem: null, minItems: 1, maxItems: 3, typeAhead: false },
  { id: 2, name: "Level 2", description: "7.5s per item, up to 3 items", secondsPerItem: 7.5, minItems: 1, maxItems: 3, typeAhead: true },
  { id: 3, name: "Level 3", description: "7.5s per item, 5+ items", secondsPerItem: 7.5, minItems: 5, maxItems: 6, typeAhead: true },
];

// ===== Lookups =====
// Returns the level with this id, or level 1 if there is none.
export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
