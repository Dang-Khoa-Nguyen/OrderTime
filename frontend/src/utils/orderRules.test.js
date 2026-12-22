// Tests for the matching rules and the result table.

// Code under test
import { cleanName, findMatch, countRight, buildRows } from "./orderRules";

const order = [
  { qty: 2, item: "flat white" },
  { qty: 1, item: "cheese toastie" },
  { qty: 3, item: "banana bread" },
];

// ===== Tests: matching =====
test("capital letters and extra spaces do not matter", () => {
  expect(cleanName("  Flat   WHITE ")).toBe("flat white");
});

test("a plural s at the end is ignored on both sides", () => {
  expect(findMatch({ qty: 2, item: "flat whites" }, order, [])).toBe(0);
  expect(findMatch({ qty: 1, item: "cheese toasties" }, order, [])).toBe(1);
  expect(findMatch({ qty: 2, item: "flat white" }, [{ qty: 2, item: "flat whites" }], [])).toBe(0);
});

test("the quantity must match", () => {
  expect(findMatch({ qty: 3, item: "flat white" }, order, [])).toBe(-1);
});

test("a different dish does not match", () => {
  expect(findMatch({ qty: 1, item: "pizza" }, order, [])).toBe(-1);
});

test("an ordered item that was already matched cannot be matched again", () => {
  expect(findMatch({ qty: 2, item: "flat white" }, order, [0])).toBe(-1);
});

test("two ordered items with the same name are matched one after the other", () => {
  const twins = [{ qty: 1, item: "cola" }, { qty: 1, item: "cola" }];
  expect(findMatch({ qty: 1, item: "cola" }, twins, [])).toBe(0);
  expect(findMatch({ qty: 1, item: "cola" }, twins, [0])).toBe(1);
});

// ===== Tests: results =====
test("rows show right, wrong and missed items", () => {
  const typed = [
    { text: "2x flat white", hit: 0 },
    { text: "2x banana bread", hit: -1 },
  ];
  expect(buildRows(order, typed)).toEqual([
    { want: "2x flat white", got: "2x flat white", verdict: "Right" },
    { want: "1x cheese toastie", got: "2x banana bread", verdict: "Wrong" },
    { want: "3x banana bread", got: "Nothing", verdict: "Missed" },
  ]);
  expect(countRight(typed)).toBe(1);
});
