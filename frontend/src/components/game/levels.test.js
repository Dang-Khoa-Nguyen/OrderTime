// Tests for the difficulty levels.
// Code under test
import { LEVELS, getLevel } from "./levels";

// ===== Tests =====
test("level 1 has no timer, levels 2 and 3 give 7.5 seconds", () => {
  expect(LEVELS.map((l) => l.secondsPerItem)).toEqual([null, 7.5, 7.5]);
});

test("level 3 orders at least 5 items", () => {
  expect(getLevel(3).minItems).toBeGreaterThanOrEqual(5);
});

test("an unknown level falls back to level 1", () => {
  expect(getLevel(99).id).toBe(1);
});
