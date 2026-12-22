// The dialog that asks the user to confirm before a menu photo uses one of their limited AI uploads.

// React imports
import { useEffect, useRef } from "react";

// ===== Components =====
// A modal dialog. Focus stays inside it (Tab loops), Escape closes it, and focus returns to the
// button that opened it when it closes.
export default function UploadConfirm({ fileName, restaurantName, remaining, onConfirm, onCancel }) {
  const box = useRef(null);
  const cancelRef = useRef(onCancel);   // always the latest onCancel, so the effect below runs only once
  cancelRef.current = onCancel;

  // Moves focus into the dialog on open, keeps Tab inside it, closes on Escape and restores focus on close.
  useEffect(() => {
    const opener = document.activeElement;
    const buttons = () => Array.from(box.current.querySelectorAll("button"));
    buttons()[0]?.focus();

    // Handles Escape and Tab while the dialog is open.
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelRef.current();
      } else if (e.key === "Tab") {
        const list = buttons();
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/70 p-4">
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        className="box-border w-full max-w-[480px] rounded-panel bg-[#FFFFFF] p-[30px] text-espresso"
      >
        <h2 id="upload-title" className="m-0 font-heading text-[28px] font-extrabold leading-[1.15] tracking-tight">
          Use 1 of your {remaining} uploads?
        </h2>
        <p className="mb-0 mt-3">
          Google Gemini will read this photo and add the items to {restaurantName}. You can fix any mistakes afterwards.
        </p>
        <div className="my-[18px] mb-6 flex items-center gap-3.5 border-y border-line py-3">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className="flex-none text-mocha">
            <path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4" />
          </svg>
          <span className="break-all font-semibold">{fileName}</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onConfirm} className="h-[54px] flex-[1_1_170px] rounded-control bg-amber font-heading text-lg font-bold text-espresso">
            Use 1 upload
          </button>
          <button type="button" onClick={onCancel} className="h-[54px] flex-[1_1_130px] rounded-control border-2 border-mocha bg-[#FFFFFF] font-heading text-lg font-bold text-espresso">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
