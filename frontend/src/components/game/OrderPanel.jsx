// The right-hand panel during a round: the order docket with tries left and the box to type one item.

// The icon path, colour and word for an item that is waiting, right or wrong.
const STATES = {
  waiting: { path: "M6 12h12", color: "text-mocha", word: "" },
  right: { path: "M5 12l4 4 10-10", color: "text-right", word: "right" },
  wrong: { path: "M6 6l12 12M18 6L6 18", color: "text-wrong", word: "wrong" },
};

// ===== Components =====
// The docket lists one line per ordered item: a dash while waiting, then a green tick if the item the player
// typed was right or a red cross if it was wrong. The full table with the answers only comes at the end.
export default function OrderPanel({ customerName, total, marks = [], triesUsed, triesLeft, draft, onDraft, onSubmit, locked, notice }) {
  const slots = Array.from({ length: total }, (_, i) => i);

  // Sends the typed item when the form is submitted.
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-dashed border-mocha pb-3">
        <h2 className="m-0 font-heading text-2xl font-bold tracking-tight">{customerName}'s order</h2>
        <span className="whitespace-nowrap font-semibold">
          {triesLeft} {triesLeft === 1 ? "try" : "tries"} left
        </span>
      </div>

      <ol className="m-0 flex-1 list-none p-0">
        {slots.map((i) => {
          const served = i < triesUsed;
          const isRight = served && marks[i];
          const look = !served ? STATES.waiting : isRight ? STATES.right : STATES.wrong;
          return (
            <li key={i} className={`flex min-h-[46px] items-center gap-3 border-b border-line text-xl font-semibold ${look.color}`}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
                <path d={look.path} />
              </svg>
              <span>{served ? `Item ${i + 1} ${look.word}` : `Item ${i + 1}`}</span>
            </li>
          );
        })}
      </ol>

      {notice && <p className="m-0 text-[17px] text-cocoa">{notice}</p>}

      <form onSubmit={handleSubmit} className="m-0">
        <label htmlFor="item" className="block font-heading text-lg font-bold">Type one item</label>
        <p className="mb-2 mt-0.5 text-[17px] text-cocoa">Write the amount first, such as 2x burger.</p>
        <div className="flex gap-2">
          <input
            id="item"
            type="text"
            autoComplete="off"
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            disabled={locked}
            className="h-14 min-w-0 flex-1 rounded-control border-2 border-mocha bg-[#FFFFFF] px-3.5 text-xl font-semibold text-espresso disabled:bg-foam"
          />
          <button
            type="submit"
            disabled={locked}
            className="h-14 rounded-control bg-amber px-[22px] font-heading text-lg font-bold text-espresso disabled:opacity-60"
          >
            Add item
          </button>
        </div>
      </form>
    </div>
  );
}
