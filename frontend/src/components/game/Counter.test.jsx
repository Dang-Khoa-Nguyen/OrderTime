// Tests for the customer picture and the counter scene, including the reduced-motion behaviour.

// Test framework imports
import { render, screen, act } from "@testing-library/react";

// Components under test
import Counter from "./Counter";
import Customer from "./Customer";
import { CUSTOMERS } from "./customers";

const rose = CUSTOMERS.find((c) => c.id === "rose");

// ===== Helpers =====
// The fake "reduce motion" setting and the components listening for it to change.
const listeners = new Set();
let reduceNow = false;

// Makes window.matchMedia report that the visitor does (or does not) want less motion,
// and tells any listener that the setting changed.
function setReducedMotion(reduce) {
  reduceNow = reduce;
  // The browser function that components call to read the setting.
  window.matchMedia = () => ({
    // The current setting.
    get matches() {
      return reduceNow;
    },
    // Remembers who wants to hear about changes.
    addEventListener: (_event, fn) => listeners.add(fn),
    // Forgets a listener.
    removeEventListener: (_event, fn) => listeners.delete(fn),
  });
  act(() => listeners.forEach((fn) => fn()));
}

// Counts the pixels of the picture, so a changed mouth can be noticed.
const pictureOf = () => screen.getByRole("img").innerHTML;

beforeEach(() => {
  jest.useFakeTimers();
  setReducedMotion(false);
});
afterEach(() => jest.useRealTimers());

// ===== Tests: customer =====
test("the picture is labelled with the customer's name", () => {
  render(<Customer customer={rose} />);
  expect(screen.getByRole("img", { name: "Rose, a customer" })).toBeInTheDocument();
});

test("the mouth moves only while the customer is talking", () => {
  const { rerender } = render(<Customer customer={rose} talking={false} />);
  const still = pictureOf();
  act(() => jest.advanceTimersByTime(400));
  expect(pictureOf()).toBe(still);

  rerender(<Customer customer={rose} talking />);
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    act(() => jest.advanceTimersByTime(170));
    seen.add(pictureOf());
  }
  expect(seen.size).toBe(2);
});

test("with reduced motion the mouth stays still even while talking", () => {
  setReducedMotion(true);
  render(<Customer customer={rose} talking />);
  const still = pictureOf();
  act(() => jest.advanceTimersByTime(600));
  expect(pictureOf()).toBe(still);
});

// ===== Tests: counter =====
test("the counter shows the restaurant's name and the customer's words", () => {
  render(<Counter customer={rose} walk="here" bubble="Thank you!" sign="Corner Café" />);
  expect(screen.getByText("Corner Café")).toBeInTheDocument();
  expect(screen.getByText("Thank you!")).toBeInTheDocument();
});

test("nobody is at the counter until a customer is given", () => {
  render(<Counter sign="Corner Café" />);
  expect(screen.queryByTestId("customer-position")).toBeNull();
});

test("the customer walks in over time, but just appears with reduced motion", () => {
  const { rerender } = render(<Counter customer={rose} walk="away" sign="x" />);
  rerender(<Counter customer={rose} walk="here" sign="x" />);
  expect(screen.getByTestId("customer-position").style.transition).toContain("850ms");

  setReducedMotion(true);
  rerender(<Counter customer={rose} walk="gone" sign="x" />);
  expect(screen.getByTestId("customer-position").style.transition).toBe("none");
});

// ===== Tests: shaking =====
test("the customer shakes when told to, and not with reduced motion", () => {
  setReducedMotion(false);
  const { rerender } = render(<Counter customer={rose} walk="here" shake={{ id: 0, strength: 0 }} />);
  expect(screen.getByTestId("customer-shake").style.animation).toBe("");

  rerender(<Counter customer={rose} walk="here" shake={{ id: 1, strength: 3 }} />);
  expect(screen.getByTestId("customer-shake").style.animation).toContain("customer-shake");

  setReducedMotion(true);
  expect(screen.getByTestId("customer-shake").style.animation).toBe("");
});
