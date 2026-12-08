import "./PixelCustomer.css";
import PixelSprite from "./PixelSprite";

// state: "idle" | "talking" | "happy" | "angry"
// Happy/angry reuse the idle frames; the wrapper's CSS adds the hop/shake.
export default function PixelCustomer({ customer, state = "idle", message, leaving = false }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 ${leaving ? "pixel-customer-leave" : "pixel-customer-enter"}`}
    >
      {message && (
        <div className="bg-white text-gray-900 text-xs px-3 py-1.5 rounded-lg border-2 border-black relative max-w-[10rem] text-center">
          {message}
          <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-black rotate-45" />
        </div>
      )}
      <div className={state === "happy" || state === "angry" ? `pixel-customer-state-${state}` : ""}>
        <PixelSprite customer={customer} mode={state === "talking" ? "talking" : "idle"} size={144} />
      </div>
      <span className="text-xs text-gray-300">{customer.name}, {customer.role.toLowerCase()}</span>
    </div>
  );
}
