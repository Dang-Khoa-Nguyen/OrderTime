// The table of a menu's items, with edit and delete buttons when the menu belongs to the user.

// Component imports
import Spinner from "./Spinner";

// Data imports
import { CATEGORY_LABELS, isCategoryType } from "../../constants/categoryType";

// ===== Components =====
// Shows name, category and price for each item. Demo menus have no action buttons.
// `pendingName` is an item being added (shown as a placeholder row), `deletingId` is an item being deleted,
// and `loading` is true while the items are being fetched.
export default function ItemsTable({ items, canEdit, onEdit, onDelete, pendingName = null, deletingId = null, loading = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th scope="col" className="w-[42%] border-b-2 border-espresso py-2 pl-0 pr-2 font-bold">Item</th>
            <th scope="col" className="w-[24%] border-b-2 border-espresso p-2 font-bold">Category</th>
            <th scope="col" className="w-[14%] border-b-2 border-espresso p-2 text-end font-bold">Price</th>
            <th scope="col" className="w-[20%] border-b-2 border-espresso py-2 pl-2 pr-0 text-end font-bold">
              {canEdit ? "Actions" : ""}
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && items.length === 0 && (
            <tr>
              <td colSpan={4} className="border-b border-line py-3 text-cocoa">
                <span role="status" className="inline-flex items-center gap-3"><Spinner /> Loading items…</span>
              </td>
            </tr>
          )}
          {items.map((item) => (
            <tr key={item.id} className={deletingId === item.id ? "opacity-50" : ""} aria-busy={deletingId === item.id}>
              <th scope="row" className="border-b border-line py-1.5 pl-0 pr-2 font-semibold">{item.name}</th>
              <td className="border-b border-line px-2 py-1.5">
                {isCategoryType(item.category_type ?? "") ? CATEGORY_LABELS[item.category_type] : "None"}
              </td>
              <td className="border-b border-line px-2 py-1.5 text-end tabular-nums">${Number(item.price).toFixed(2)}</td>
              <td className="h-11 border-b border-line py-1.5 pl-2 pr-0 text-end">
                {canEdit && (
                  <span className="inline-flex">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="h-11 w-11 border-0 bg-transparent text-mocha"
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className="mx-auto">
                        <path d="M4 20l1-4L16 5l3 3L8 19z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete ${item.name}`}
                      className="h-11 w-11 border-0 bg-transparent text-wrong disabled:opacity-50"
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mx-auto">
                        <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                      </svg>
                    </button>
                  </span>
                )}
              </td>
            </tr>
          ))}
          {pendingName && (
            <tr>
              <th scope="row" className="border-b border-line py-1.5 pl-0 pr-2 font-semibold text-cocoa">{pendingName}</th>
              <td colSpan={3} className="h-11 border-b border-line px-2 py-1.5 text-cocoa">
                <span role="status" className="inline-flex items-center gap-3"><Spinner /> Adding…</span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
