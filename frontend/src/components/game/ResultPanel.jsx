// The right-hand panel after a round: how many items were right and a table of what was ordered and typed.

// The tick, cross and dash icon paths and colours for each verdict.
const VERDICT = {
  Right: { path: "M5 12l4 4 10-10", color: "text-right" },
  Wrong: { path: "M6 6l12 12M18 6L6 18", color: "text-wrong" },
  Missed: { path: "M6 12h12", color: "text-wrong" },
};

// ===== Components =====
// Shows "N of M items right", a message about how the customer left, the table and the two follow-up buttons.
export default function ResultPanel({ rightCount, total, message, rows, onNext, onChange }) {
  return (
    <div className="flex flex-1 flex-col gap-[18px]">
      <div>
        <h2 className="m-0 font-heading text-[32px] font-extrabold leading-[1.15] tracking-tight">
          {rightCount} of {total} items right
        </h2>
        <p className="mb-0 mt-1.5 text-cocoa">{message}</p>
      </div>

      <table className="w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th scope="col" className="w-[38%] border-b-2 border-espresso py-2 pl-0 pr-2 font-bold">They ordered</th>
            <th scope="col" className="w-[36%] border-b-2 border-espresso p-2 font-bold">You typed</th>
            <th scope="col" className="w-[26%] border-b-2 border-espresso py-2 pl-2 pr-0 font-bold">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const v = VERDICT[r.verdict];
            return (
              <tr key={i}>
                <th scope="row" className="border-b border-line py-3 pl-0 pr-2 font-semibold">{r.want}</th>
                <td className="border-b border-line p-3 px-2">{r.got || "—"}</td>
                <td className={`border-b border-line py-3 pl-2 pr-0 font-bold ${v.color}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
                      <path d={v.path} />
                    </svg>
                    {r.verdict}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-auto flex flex-wrap gap-2.5">
        <button type="button" onClick={onNext} className="h-14 flex-[1_1_180px] rounded-control bg-amber font-heading text-lg font-bold text-espresso">
          Next customer
        </button>
        <button type="button" onClick={onChange} className="h-14 flex-[1_1_180px] rounded-control border-2 border-mocha bg-[#FFFFFF] font-heading text-lg font-bold text-espresso">
          Change menu or level
        </button>
      </div>
    </div>
  );
}
