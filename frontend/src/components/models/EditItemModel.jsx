// Dialog for editing a menu item's name, price and category.
// React imports
import { useState } from "react";

// Data imports
import { CATEGORY_TYPES, CATEGORY_LABELS } from "../../constants/categoryType";

// ===== Components =====
// Form filled with the item's current values.
export default function EditItemModel({ item, onClose, onSave }) {
    const [name, setName] = useState(item.name)
    const [price, setPrice] = useState(item.price)
    const [categoryType, setCategoryType] = useState(item.category_type ?? "")

    // ===== Handlers =====
    // Passes the edited values to onSave as form data.
    const handleSubmit = () => {
        if (!categoryType) {
            alert("Please select a category.");
            return;
        }
        const formData = new FormData()
        formData.append("id", item.id)
        formData.append("name", name)
        formData.append("price", price)
        formData.append("category_type", categoryType)
        onSave(formData)
    }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-96">
        <h3 className="text-white text-lg font-medium mb-4">Edit item</h3>

        <div className="flex flex-col gap-3">
          <div>
            <label className="text-gray-400 text-xs uppercase mb-1 block">Item name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs uppercase mb-1 block">Price</label>
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs uppercase mb-1 block">Category</label>
            <select
              value={categoryType}
              onChange={(e) => setCategoryType(e.target.value)}
              className="w-full border p-2 mb-4 bg-white rounded-lg text-gray-700"
            >
              <option value="">Select Category</option>
              {CATEGORY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {CATEGORY_LABELS[type]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 border border-gray-600 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm bg-blue-700 text-white rounded-lg"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}