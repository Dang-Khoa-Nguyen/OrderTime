// A small spinning ring that shows something is loading.

// ===== Components =====
// Draws the ring. It stands still if the visitor prefers reduced motion.
export default function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 flex-none animate-spin rounded-full border-2 border-mocha border-t-transparent motion-reduce:animate-none"
    />
  );
}
