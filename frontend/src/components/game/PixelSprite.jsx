// Draws one customer on a canvas and animates it while idle or talking.
// React imports
import { useEffect, useMemo, useRef } from "react";

// Sprite data imports
import { IDLE_FRAMES, IDLE_SEQUENCE, TALK_FRAMES, buildFrame } from "./customers";

const IDLE_MS = 240;
const TALK_MS = 120;

// ===== Components =====
// Shows the customer's animation at the requested size.
export default function PixelSprite({ customer, mode = "idle", size = 160 }) {
  const canvasRef = useRef(null);
  const frames = useMemo(
    () => ({
      idle: IDLE_FRAMES.map((f) => buildFrame(customer, f)),
      talking: TALK_FRAMES.map((f) => buildFrame(customer, f)),
    }),
    [customer]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const talking = mode === "talking";
    let tick = 0;
    let last = 0;
    let raf;

    // Draws the current frame, scaled up without smoothing.
    const paint = () => {
      const src = talking
        ? frames.talking[tick % frames.talking.length]
        : frames.idle[reduceMotion ? 0 : IDLE_SEQUENCE[tick % IDLE_SEQUENCE.length]];
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    };

    // Moves to the next frame once enough time has passed.
    const loop = (t) => {
      if (t - last >= (talking ? TALK_MS : IDLE_MS)) {
        last = t;
        tick++;
        paint();
      }
      raf = requestAnimationFrame(loop);
    };

    paint();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [frames, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={256}
      height={256}
      role="img"
      aria-label={`${customer.name}, ${customer.role.toLowerCase()}`}
      style={{ width: size, height: size, imageRendering: "pixelated" }}
    />
  );
}
