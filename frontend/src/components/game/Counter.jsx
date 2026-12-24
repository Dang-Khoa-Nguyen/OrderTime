// The diner counter scene: back wall, the customer who walks up, their speech bubble and the counter with the restaurant's sign.

// Component and hook imports
import Customer from "./Customer";
import SpeechBubble from "./SpeechBubble";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion";

// How far the customer is moved sideways for each walk state, as a share of their own width.
const WALK_X = { away: "-420%", here: "0%", gone: "420%" };
const CUSTOMER_WIDTH = "min(46%, 300px)";

// ===== Components =====
// walk is "away" (not arrived yet), "here" (at the counter) or "gone" (left).
// Children are drawn on top of the scene, for example the timer or the page heading.
// With reduced motion on, the customer appears and leaves without walking and does not shake.
// `shake` is {id, strength}: a new id shakes the customer once, and a bigger strength shakes harder.
export default function Counter({ customer, walk = "away", talking = false, bubble = "", bubbleAngry = false, shake = null, sign = "", className = "", children }) {
  const reducedMotion = usePrefersReducedMotion();
  const walking = !reducedMotion && walk !== "away";
  const shaking = !reducedMotion && shake?.id > 0;

  return (
    <section
      aria-label="Counter"
      className={`relative min-h-[clamp(310px,48vw,620px)] min-w-0 overflow-hidden rounded-panel bg-wall ${className}`}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[34%] bg-roast" />

      {customer && (
        <div
          data-testid="customer-position"
          data-walk={walk}
          className="absolute"
          style={{
            left: "62%",
            bottom: "13%",
            width: CUSTOMER_WIDTH,
            marginLeft: `calc(${CUSTOMER_WIDTH} / -2)`,
            transform: `translateX(${WALK_X[walk]})`,
            transition: walking ? "transform 850ms steps(9)" : "none",
          }}
        >
          {/* Changing the key restarts the shake each time the player gets an item wrong. */}
          <div
            key={shake?.id || 0}
            data-testid="customer-shake"
            style={shaking ? { "--shake": `${shake.strength * 4}px`, animation: `customer-shake ${300 + shake.strength * 100}ms linear` } : undefined}
          >
            <Customer customer={customer} talking={talking} />
          </div>
        </div>
      )}

      <SpeechBubble text={bubble} angry={bubbleAngry} />

      {children}

      <div className="absolute inset-x-0 bottom-0 box-border flex h-[18%] items-center justify-center border-t-[10px] border-counterTop bg-counter px-5">
        {sign && (
          <span className="rounded-[4px] bg-espresso px-3.5 py-1.5 text-center font-heading text-lg font-bold text-white">
            {sign}
          </span>
        )}
      </div>
    </section>
  );
}
