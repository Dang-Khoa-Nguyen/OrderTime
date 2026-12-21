// Tests for reading typed orders.
// Code under test
import { parseOrderText } from "./parseOrderText";

// ===== Helpers =====
// Parses text and drops the ids, so results are easy to compare.
const simple = (text) => parseOrderText(text).map(({ qty, item }) => ({ qty, item }));

// ===== Tests =====
test('reads "2x burger, 1 cola"', () => {
  expect(simple("2x burger, 1 cola")).toEqual([
    { qty: 2, item: "burger" },
    { qty: 1, item: "cola" },
  ]);
});

test("quantity defaults to 1", () => {
  expect(simple("fries")).toEqual([{ qty: 1, item: "fries" }]);
});

test("ignores blank input and stray commas", () => {
  expect(simple("  , ,\n")).toEqual([]);
});

test("every row gets its own id", () => {
  const ids = [...parseOrderText("a, b"), ...parseOrderText("c")].map((o) => o.id);
  expect(new Set(ids).size).toBe(3);
});
