// Makes the device vibrate when the player gets an item wrong, on devices and browsers that support it.

// ===== Patterns =====
// Returns the vibration pattern (milliseconds of buzz and pause) for a wrong item: angrier customers get a longer, harsher one.
export function wrongPattern(anger = 0) {
  if (anger >= 2) return [300, 100, 300, 100, 300];
  if (anger === 1) return [250, 100, 250];
  return [200];
}

// ===== Vibration =====
// Vibrates with the given pattern. Does nothing where the browser has no vibration (for example iPhones and desktops).
export function buzz(pattern) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Some browsers block vibration until the page has been tapped; that is fine.
  }
}
