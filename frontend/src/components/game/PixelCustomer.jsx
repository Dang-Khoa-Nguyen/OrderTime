// A customer with a speech bubble and walk-in, leave and mood animations.
// Style imports
import "./PixelCustomer.css";

// Component imports
import PixelSprite from "./PixelSprite";

// ===== Components =====
// state is "idle", "talking", "happy" or "angry".
// Happy and angry reuse the idle frames and add a hop or shake with CSS.
export default function PixelCustomer({ customer, state = "idle", message, leaving = false, size = 144 }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 ${leaving ? "pixel-customer-leave" : "pixel-customer-enter"}`}
    >
      {message && (
        <div className="bg-white text-gray-900 text-sm font-semibold px-4 py-2 rounded-lg border-2 border-black relative max-w-[16rem] text-center">
          {message}
          <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-black rotate-45" />
        </div>
      )}
      <div className={state === "happy" || state === "angry" ? `pixel-customer-state-${state}` : ""}>
        <PixelSprite customer={customer} mode={state === "talking" ? "talking" : "idle"} size={size} />
      </div>
    </div>
  );
}
