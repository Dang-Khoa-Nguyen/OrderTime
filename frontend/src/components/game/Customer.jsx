// A pixel-art customer drawn as an SVG, whose mouth opens and closes while they talk.

// React imports
import { useEffect, useMemo, useState } from "react";

// Data and hook imports
import { buildLayers } from "./customers";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion";

const MOUTH_MS = 170;

// ===== Components =====
// Draws the customer at the width of its container. The mouth moves only while `talking` is true,
// and stays still if the visitor prefers reduced motion.
export default function Customer({ customer, talking = false }) {
  const reducedMotion = usePrefersReducedMotion();
  const [mouthOpen, setMouthOpen] = useState(false);
  const moving = talking && !reducedMotion;

  useEffect(() => {
    if (!moving) {
      setMouthOpen(false);
      return;
    }
    const id = setInterval(() => setMouthOpen((open) => !open), MOUTH_MS);
    return () => clearInterval(id);
  }, [moving]);

  const layers = useMemo(() => buildLayers(customer, mouthOpen), [customer, mouthOpen]);

  return (
    <div className="w-full" style={{ aspectRatio: "16 / 20" }}>
      <svg
        viewBox="0 0 16 20"
        width="100%"
        height="100%"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${customer.name}, a customer`}
        className="block"
      >
        {layers.map((layer) => (
          <path key={layer.fill} d={layer.d} fill={layer.fill} />
        ))}
      </svg>
    </div>
  );
}
