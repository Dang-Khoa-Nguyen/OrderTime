// The white speech bubble that shows what the customer is saying.

// ===== Components =====
// Shows the text in a bubble at the top left of the counter. With no text it stays on the page
// but hidden, so screen readers still announce the next thing the customer says.
// An angry line gets a red border, red heavy text and a bigger size so it hits harder.
export default function SpeechBubble({ text, angry = false }) {
  const look = angry
    ? "border-[3px] border-wrong px-3 py-2.5 font-extrabold text-wrong text-[clamp(18px,1.9vw,24px)]"
    : "px-4 py-3 font-semibold text-espresso text-[clamp(16px,1.6vw,20px)]";
  return (
    <p
      aria-live="polite"
      className={
        text
          ? `absolute left-5 top-14 m-0 max-w-[min(46%,270px)] rounded-[10px_10px_10px_2px] bg-white font-heading leading-snug ${look}`
          : "sr-only"
      }
    >
      {text}
    </p>
  );
}
