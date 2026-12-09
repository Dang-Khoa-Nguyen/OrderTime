import "./PixelCustomer.css";
import PixelSprite from "./PixelSprite";

// state: "idle" | "talking" | "happy" | "angry"
// Happy/angry reuse the idle frames; the wrapper's CSS adds the hop/shake.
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
