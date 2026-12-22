// The countdown bar shown at the top of the counter on timed levels.

// ===== Components =====
// Draws the time left for the current item as a bar and as a number. The bar turns coral in the last 2.5 seconds.
export default function TimerBar({ left, limit }) {
  const share = limit ? Math.max(0, Math.min(1, left / limit)) : 0;
  const urgent = left < 2.5;

  return (
    <div role="timer" aria-label="Time left for this item" className="absolute inset-x-5 top-4 flex items-center gap-3">
      <div className="h-3 flex-1 overflow-hidden rounded-[6px] bg-espresso">
        <div
          className={`h-full ${urgent ? "bg-[#FF8A70]" : "bg-amber"}`}
          style={{ width: `${share * 100}%` }}
        />
      </div>
      <span className="font-heading text-xl font-bold text-white">{left.toFixed(1)}s</span>
    </div>
  );
}
