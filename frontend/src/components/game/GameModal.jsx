// The game window: customer scene, serving input, timer and the final result table.
// React imports
import { useEffect, useRef, useState } from "react";

// Icon imports
import { MdOutlineReplay, MdClose } from "react-icons/md";
import { FaConciergeBell } from "react-icons/fa";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { CiCircleCheck } from "react-icons/ci";

// Component imports
import PixelCustomer from "./PixelCustomer";

// Style imports
import "./GameModal.css";

// ===== Components =====
// Full-screen game window: the diner scene on top and the serving area below.
// The player serves one item per try, and scores appear only at the end.
export default function GameModal({
  customer,
  customerState,
  customerMessage,
  isLeaving,
  hasLeft,
  isSpeaking,
  notice,
  text,
  showAnswer,
  onToggleAnswer,
  freeText,
  setFreeText,
  orders,
  details = [],
  attemptsTotal,
  attemptsUsed,
  levelName,
  secondsPerItem,
  deadline,
  timedOut,
  isBusy,
  overallScore,
  passScore,
  onServe,
  onReplay,
  onNext,
  onClose,
}) {
  const inputRef = useRef(null);

  // Lock page scroll while the game is open; Esc closes it.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Closes the game when Escape is pressed.
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Keep the cursor in the input whenever the player can serve, so they can type straight away.
  useEffect(() => {
    if (!hasLeft && !isBusy) inputRef.current?.focus();
  }, [customer, hasLeft, isBusy]);

  const attemptsLeft = Math.max(0, attemptsTotal - attemptsUsed);

  // Items the player typed that don't match anything the customer ordered.
  const matchedItems = new Set(details.map((d) => d.userItem).filter(Boolean));
  const extraItems = orders.filter((o) => !matchedItems.has(o.item));

  const scoreStyle =
    overallScore >= passScore ? "bg-green-900/60 text-green-300" :
    overallScore >= 50 ? "bg-yellow-900/60 text-yellow-300" :
    "bg-red-900/60 text-red-300";

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order game"
        className="game-modal-enter w-full max-w-6xl h-full max-h-[56rem] flex flex-col rounded-xl overflow-hidden border-4 border-[#2a170f] bg-gray-900 text-white"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[#2a170f]">
          <div className="text-left">
            <p className="font-semibold">
              {hasLeft ? (timedOut ? "Customer left" : "Customer served") : `${customer.name}, ${customer.role.toLowerCase()}`}
              <span className="ml-2 text-xs font-normal px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">{levelName}</span>
            </p>
            <p className="text-xs text-gray-300">
              {hasLeft ? "Ready for the next one?" : isSpeaking ? "Ordering..." : "Waiting for your order"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!hasLeft && (
              <>
                <button
                  onClick={onReplay}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium bg-[#895413] hover:bg-[#7c4b0c] active:scale-95 transition"
                >
                  <MdOutlineReplay /> Replay
                </button>
                <button
                  onClick={onToggleAnswer}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium bg-gray-700 hover:bg-gray-600 active:scale-95 transition"
                >
                  {showAnswer ? <FaEyeSlash /> : <FaEye />} {showAnswer ? "Hide order" : "Show order"}
                </button>
              </>
            )}
            <button
              onClick={onClose}
              aria-label="Close game"
              className="p-2 rounded-lg text-lg hover:bg-white/10 active:scale-95 transition"
            >
              <MdClose />
            </button>
          </div>
        </div>

        {/* Scene */}
        <div className="game-scene flex-[3] min-h-0">
          <div className="game-scene-window game-scene-window-left" />
          <div className="game-scene-window game-scene-window-right" />
          <div className="game-scene-board">ORDER HERE</div>

          {!hasLeft && (
            <div className="absolute inset-x-0 bottom-[14%] z-[1] flex justify-center">
              <PixelCustomer
                customer={customer}
                state={customerState}
                message={customerMessage}
                leaving={isLeaving}
                size="min(34vh, 300px)"
              />
            </div>
          )}

          {hasLeft && (
            <div className="absolute inset-0 z-[3] flex items-center justify-center p-4">
              <div className="w-full max-w-2xl max-h-full overflow-y-auto bg-gray-900/95 border-2 border-[#2a170f] rounded-xl px-6 py-5 flex flex-col items-center gap-4">
                <div className="flex items-center gap-4">
                  <p className="text-lg font-semibold">
                    {timedOut ? "Too slow — the customer left!" : overallScore >= passScore ? "Great job!" : "Keep practising!"}
                  </p>
                  <div className={`flex items-center gap-1 text-2xl font-bold px-4 py-1 rounded-full ${scoreStyle}`}>
                    <CiCircleCheck /> {overallScore}%
                  </div>
                </div>

                <ResultTable details={details} extraItems={extraItems} />

                <p className="w-full text-left text-xs text-gray-300 bg-gray-800 rounded-lg px-3 py-2">
                  <span className="text-gray-400 block">The customer said:</span>
                  {text}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={onNext}
                    autoFocus
                    className="px-5 py-2 rounded-lg text-sm font-medium bg-[#185FA5] hover:bg-[#0C447C] active:scale-95 transition"
                  >
                    Next customer
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-2 rounded-lg text-sm font-medium bg-gray-700 hover:bg-gray-600 active:scale-95 transition"
                  >
                    Finish
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="game-scene-counter" />
        </div>

        {/* Typing area */}
        <div className="flex-[2] min-h-0 flex flex-col gap-3 px-4 sm:px-8 py-4 bg-gray-800 border-t-4 border-[#2a170f] text-left">
          {notice && <p className="text-xs text-yellow-300">{notice}</p>}

          {showAnswer && (
            <p className="text-sm bg-gray-700 rounded-lg px-3 py-2">
              <span className="text-gray-400 text-xs block">The customer said:</span>
              {text}
            </p>
          )}

          <form
            className="flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onServe();
            }}
          >
            <input
              ref={inputRef}
              className="flex-1 rounded-lg px-4 py-3 text-gray-900 bg-white text-base disabled:opacity-60"
              placeholder='Type one item, e.g. "2x burger" — press Enter to serve'
              value={freeText}
              disabled={isBusy || hasLeft}
              onChange={(e) => setFreeText(e.target.value)}
            />
            <button
              type="submit"
              disabled={isBusy || hasLeft || !freeText.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 transition rounded-lg px-6 py-3 text-sm font-medium disabled:opacity-50 disabled:pointer-events-none"
            >
              <FaConciergeBell /> Serve
            </button>
          </form>

          {/* Tries left: one per item the customer ordered. No right/wrong shown here. */}
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: attemptsTotal }, (_, i) => (
                <span
                  key={i}
                  className={`w-4 h-4 rounded-sm border-2 border-[#2a170f] ${i < attemptsUsed ? "bg-gray-600" : "bg-amber-400"}`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-300">
              {hasLeft
                ? "All items served."
                : `${attemptsLeft} of ${attemptsTotal} item${attemptsTotal === 1 ? "" : "s"} left to serve`}
            </p>
          </div>

          {secondsPerItem != null && !hasLeft && (
            <Countdown deadline={deadline} seconds={secondsPerItem} paused={isBusy} />
          )}
        </div>
      </div>
    </div>
  );
}

// ===== Result summary =====
// Gives the label and colour for one ordered item, based on its score.
function itemStatus(d) {
  if (d.finalScore === 0) return { label: "Missed", style: "bg-red-900/60 text-red-300" };
  if (!d.qtyCorrect) return { label: "Wrong quantity", style: "bg-yellow-900/60 text-yellow-300" };
  if (d.itemScore < 100) return { label: "Spelling", style: "bg-yellow-900/60 text-yellow-300" };
  return { label: "Correct", style: "bg-green-900/60 text-green-300" };
}

// Table comparing what the customer ordered with what the player typed.
function ResultTable({ details, extraItems }) {
  if (details.length === 0) return null;

  return (
    <table className="w-full text-sm text-left border-collapse">
      <thead>
        <tr className="text-xs text-gray-400 uppercase border-b border-gray-700">
          <th className="py-2 pr-2 font-semibold">Customer ordered</th>
          <th className="py-2 pr-2 font-semibold">You typed</th>
          <th className="py-2 pr-2 font-semibold">Result</th>
          <th className="py-2 text-right font-semibold">Score</th>
        </tr>
      </thead>
      <tbody>
        {details.map((d, i) => {
          const status = itemStatus(d);
          const missed = d.finalScore === 0;
          return (
            <tr key={i} className="border-b border-gray-800">
              <td className="py-2 pr-2">
                <span className="text-blue-300 font-semibold">x{d.expectedQty}</span> {d.expectedItem}
              </td>
              <td className={`py-2 pr-2 ${missed ? "text-gray-500 italic" : ""}`}>
                {missed || !d.userItem ? "—" : (
                  <>
                    <span className={d.qtyCorrect ? "text-blue-300 font-semibold" : "text-yellow-300 font-semibold"}>
                      x{d.userQty}
                    </span>{" "}
                    {d.userItem}
                  </>
                )}
              </td>
              <td className="py-2 pr-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${status.style}`}>{status.label}</span>
              </td>
              <td className="py-2 text-right tabular-nums">{d.finalScore}%</td>
            </tr>
          );
        })}
        {extraItems.map((o) => (
          <tr key={o.id} className="border-b border-gray-800">
            <td className="py-2 pr-2 text-gray-500 italic">—</td>
            <td className="py-2 pr-2">
              <span className="text-blue-300 font-semibold">x{o.qty}</span> {o.item}
            </td>
            <td className="py-2 pr-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">Not ordered</span>
            </td>
            <td className="py-2 text-right text-gray-500">—</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ===== Timer =====
// Countdown bar for timed levels; shows a hint until the clock starts.
function Countdown({ deadline, seconds, paused }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (deadline == null) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [deadline]);

  if (deadline == null) {
    return (
      <p className="text-xs text-gray-400">
        ⏱ {paused ? "Timer paused" : `You'll have ${seconds}s per item once the customer finishes talking.`}
      </p>
    );
  }

  const left = Math.max(0, (deadline - now) / 1000);
  const pct = Math.min(100, (left / seconds) * 100);
  const color = left <= 2 ? "bg-red-500" : left <= 4 ? "bg-yellow-400" : "bg-green-500";

  return (
    <div className="flex items-center gap-3" role="timer" aria-live="off">
      <span className={`w-14 text-right font-mono font-bold tabular-nums ${left <= 2 ? "text-red-400" : "text-white"}`}>
        {left.toFixed(1)}s
      </span>
      <div className="flex-1 h-3 rounded-full bg-gray-700 overflow-hidden border border-[#2a170f]">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
