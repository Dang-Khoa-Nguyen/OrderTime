// Parses free text like "2x burger, 1 cola, fries" into the
// {qty, item} shape fetchCheckAnswer already expects.
const LINE_PATTERN = /^(\d+)\s*x?\s*(.+)$/i;

export function parseOrderText(text) {
  return text
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, index) => {
      const match = part.match(LINE_PATTERN);
      if (match) {
        return { qty: parseInt(match[1], 10), item: match[2].trim(), id: Date.now() + index };
      }
      return { qty: 1, item: part, id: Date.now() + index };
    });
}
