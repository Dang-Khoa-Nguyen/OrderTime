// Hook that tells components whether the visitor asked their system for less motion.

// React imports
import { useEffect, useState } from "react";

// ===== Helpers =====
// Returns the browser's reduced-motion setting, or null where the browser cannot tell.
const getQuery = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

// ===== Hooks =====
// Returns true when "reduce motion" is on, and updates if the setting changes while the page is open.
export default function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => getQuery()?.matches ?? false);

  useEffect(() => {
    const query = getQuery();
    if (!query) return;
    // Copies the current setting into state.
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}
