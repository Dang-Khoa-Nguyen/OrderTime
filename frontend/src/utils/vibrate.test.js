// Tests for the vibration helper: patterns by anger and safe behaviour where vibration is missing.

// Code under test
import { buzz, wrongPattern } from "./vibrate";

// ===== Tests =====
test("angrier customers get a longer buzz", () => {
  expect(wrongPattern(0)).toEqual([200]);
  expect(wrongPattern(1).length).toBeGreaterThan(wrongPattern(0).length);
  expect(wrongPattern(2).length).toBeGreaterThan(wrongPattern(1).length);
});

test("buzz passes the pattern to the browser", () => {
  navigator.vibrate = jest.fn();
  buzz([200]);
  expect(navigator.vibrate).toHaveBeenCalledWith([200]);
  delete navigator.vibrate;
});

test("buzz does nothing where the browser cannot vibrate", () => {
  delete navigator.vibrate;
  expect(() => buzz([200])).not.toThrow();
});
