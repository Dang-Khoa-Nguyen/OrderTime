// The rules for deciding whether what the player typed matches what the customer ordered, and for building the result table.

// ===== Matching =====
// Lowercases, trims and squeezes spaces, and drops one plural "s" at the end.
// So "Flat Whites" and "flat white" give the same name.
export function cleanName(text) {
  return text.toLowerCase().trim().replace(/\s+/g, " ").replace(/s$/, "");
}

// Finds which ordered item a typed {qty, item} matches. The quantity must be equal, the name must be
// the same after cleanName, and an ordered item that was already matched cannot be matched again.
// Returns its index in `order`, or -1 if nothing matches.
export function findMatch(typedItem, order, alreadyMatched) {
  const name = cleanName(typedItem.item);
  return order.findIndex(
    (ordered, i) =>
      !alreadyMatched.includes(i) && ordered.qty === typedItem.qty && cleanName(ordered.item) === name
  );
}

// ===== Results =====
// Counts how many typed items matched something that was ordered.
export function countRight(typed) {
  return typed.filter((t) => t.hit >= 0).length;
}

// Builds one result row per ordered item: what they ordered, what the player typed for it, and a verdict.
// "Right" means a typed item matched it. Otherwise the next wrong thing the player typed is shown as "Wrong",
// and if the player typed nothing more it is "Missed".
export function buildRows(order, typed) {
  const wrongOnes = typed.filter((t) => t.hit < 0);
  return order.map((ordered, i) => {
    const want = `${ordered.qty}x ${ordered.item}`;
    const right = typed.find((t) => t.hit === i);
    if (right) return { want, got: right.text, verdict: "Right" };
    const wrong = wrongOnes.shift();
    return wrong ? { want, got: wrong.text, verdict: "Wrong" } : { want, got: "Nothing", verdict: "Missed" };
  });
}
