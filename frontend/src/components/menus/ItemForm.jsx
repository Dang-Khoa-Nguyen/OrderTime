// The form under the items table for adding a new item or changing the one being edited.

// React imports
import { useEffect, useState } from "react";

// Data imports
import { CATEGORY_TYPES, CATEGORY_LABELS } from "../../constants/categoryType";

// ===== Components =====
// Fields for name, category and price. When `editing` is an item, the fields start with its values.
// While `saving` is true the buttons are disabled and say what is happening.
export default function ItemForm({ editing, onSave, onCancelEdit, error, saving = false }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("food");
  const [price, setPrice] = useState("");

  // Fills the fields when an item is picked for editing, and empties them when editing stops.
  useEffect(() => {
    setName(editing?.name ?? "");
    setCategory(editing?.category_type ?? "food");
    setPrice(editing ? String(editing.price) : "");
  }, [editing]);

  // Sends the values up and clears the form if the save worked.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    const saved = await onSave({ name: name.trim(), category_type: category, price });
    if (saved && !editing) {
      setName("");
      setPrice("");
    }
  };

  const fieldClass = "h-12 w-full box-border rounded-control border-2 border-mocha bg-[#FFFFFF] px-3 text-lg text-espresso";

  return (
    <div className="mt-[22px]">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2.5">
        <div className="min-w-0 flex-[3_1_180px]">
          <label htmlFor="iname" className="mb-1 block font-semibold">Item name</label>
          <input id="iname" type="text" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
        </div>
        <div className="min-w-0 flex-[1_1_120px]">
          <label htmlFor="icat" className="mb-1 block font-semibold">Category</label>
          <select id="icat" value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass}>
            {CATEGORY_TYPES.map((type) => (
              <option key={type} value={type}>{CATEGORY_LABELS[type]}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0 flex-[1_1_90px]">
          <label htmlFor="iprice" className="mb-1 block font-semibold">Price ($)</label>
          <input id="iprice" type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={fieldClass} />
        </div>
        <button type="submit" disabled={saving} className="h-12 flex-none rounded-control bg-espresso px-5 font-heading font-bold text-white disabled:opacity-60">
          {saving ? (editing ? "Saving…" : "Adding…") : editing ? "Save changes" : "Add item"}
        </button>
        {editing && (
          <button type="button" onClick={onCancelEdit} disabled={saving} className="h-12 flex-none rounded-control border-2 border-mocha bg-[#FFFFFF] px-4 font-heading font-bold text-espresso">
            Cancel
          </button>
        )}
      </form>
      {error && <p role="alert" className="mb-0 mt-2 font-semibold text-wrong">{error}</p>}
    </div>
  );
}
