// The white speech bubble that shows what the customer is saying.

// ===== Components =====
// Shows the text in a bubble at the top left of the counter. With no text it stays on the page
// but hidden, so screen readers still announce the next thing the customer says.
export default function SpeechBubble({ text }) {
  return (
    <p
      aria-live="polite"
      className={
        text
          ? "absolute left-5 top-14 m-0 max-w-[min(46%,270px)] rounded-[10px_10px_10px_2px] bg-white px-4 py-3 font-heading font-semibold leading-snug text-espresso text-[clamp(16px,1.6vw,20px)]"
          : "sr-only"
      }
    >
      {text}
    </p>
  );
}
