// Turns typed text like "2x burger, 1 cola, fries" into a list of {qty, item}.
const LINE_PATTERN = /^(\d+)\s*x?\s*(.+)$/i;

// Unique ids so rows added at different times never clash.
let nextId = 1;

// ===== Parsing =====
// Splits on commas and new lines and reads an optional leading quantity (default 1).
export function parseOrderText(text) {
  return text
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(LINE_PATTERN);
      if (match) {
        return { qty: parseInt(match[1], 10), item: match[2].trim(), id: nextId++ };
      }
      return { qty: 1, item: part, id: nextId++ };
    });
}
