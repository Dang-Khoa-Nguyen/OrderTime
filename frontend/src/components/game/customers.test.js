// Tests for the customers' pixel art and for choosing who comes to the counter next.

// Code under test
import { CUSTOMERS, buildLayers, randomCustomer, getLine, getAnger, reactionVoice } from "./customers";

// ===== Tests: pixel art =====
test("there are four customers with a 13-row head of 16 pixels each", () => {
  expect(CUSTOMERS.map((c) => c.name)).toEqual(["Arthur", "Sophie", "Rose", "Leo"]);
  CUSTOMERS.forEach((c) => {
    expect(c.head).toHaveLength(13);
    c.head.forEach((row) => expect(row).toHaveLength(16));
  });
});

test("every letter used in a head has a colour", () => {
  CUSTOMERS.forEach((c) => {
    const letters = new Set(c.head.join("").replace(/\./g, ""));
    letters.forEach((letter) => expect(c.colors[letter]).toBeDefined());
  });
});

test("opening the mouth changes the picture, closing it restores it", () => {
  const rose = CUSTOMERS.find((c) => c.id === "rose");
  expect(buildLayers(rose, true)).not.toEqual(buildLayers(rose, false));
  expect(buildLayers(rose, false)).toEqual(buildLayers(rose));
});

// ===== Tests: tempers =====
test("only the old man is angry, and his complaints get harsher each time", () => {
  const byId = (id) => CUSTOMERS.find((c) => c.id === id);
  expect(CUSTOMERS.filter((c) => getAnger(c) > 0).map((c) => c.id)).toEqual(["arthur"]);

  const arthur = byId("arthur");
  const lines = [0, 1, 2, 5].map((n) => getLine(arthur, "wrong", n));
  expect(new Set(lines.slice(0, 3)).size).toBe(3);
  expect(lines[3]).toBe(lines[2]); // stays at the harshest line
});

test("calm customers use the plain lines", () => {
  const leo = CUSTOMERS.find((c) => c.id === "leo");
  expect(getLine(leo, "wrong", 3)).toBe("That's not what I want to order.");
  expect(getLine(leo, "happy")).toBe("Thank you!");
  expect(getLine(leo, "late")).toBe("You are so late!");
  expect(reactionVoice(leo)).toEqual({ pitch: leo.pitch, rate: leo.rate, sex: leo.sex });
});

// ===== Tests: choosing a customer =====
test("the same customer never comes twice in a row", () => {
  for (let i = 0; i < 200; i++) {
    expect(randomCustomer("rose").id).not.toBe("rose");
  }
});

test("any customer can come first", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(randomCustomer().id);
  expect(seen.size).toBe(4);
});
