// The left column of the Menus page: your restaurants, a box to add one, and the read-only demo menus.

// React imports
import { useState } from "react";

// Component imports
import Spinner from "./Spinner";

// ===== Components =====
// One restaurant button; the chosen one is dark.
function RestaurantButton({ restaurant, selected, onPick }) {
  return (
    <button
      type="button"
      onClick={() => onPick(restaurant.id)}
      aria-pressed={selected}
      className={`flex min-h-[50px] w-full items-center rounded-control px-3.5 py-2 text-left text-lg font-semibold ${
        selected ? "bg-espresso text-white" : "bg-transparent text-espresso hover:bg-foam"
      }`}
    >
      {restaurant.name}
    </button>
  );
}

// Lists the user's own restaurants, the "New restaurant" form and the shared demo menus.
// While a restaurant is being created, `adding` holds its name: the Add button is disabled and a placeholder row is shown.
// `loading` is true while the list itself is loading.
export default function RestaurantList({ mine, demos, selectedId, onPick, onAdd, error, adding = null, loading = false }) {
  const [name, setName] = useState("");

  // Creates the restaurant when the form is sent, then clears the box.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || adding) return;
    const created = await onAdd(name.trim());
    if (created) setName("");
  };

  return (
    <aside aria-label="Restaurants" className="min-w-0 flex-[1_1_260px]">
      <h2 className="mb-1.5 mt-0 font-heading text-xl font-bold">Your restaurants</h2>
      {loading && mine.length === 0 && demos.length === 0 && (
        <p role="status" className="mx-3.5 my-2 text-[17px] text-cocoa">Loading restaurants…</p>
      )}
      {!loading && !adding && mine.length === 0 && <p className="mx-3.5 my-2 text-[17px] text-cocoa">You have no restaurants yet.</p>}
      {mine.map((r) => (
        <RestaurantButton key={r.id} restaurant={r} selected={r.id === selectedId} onPick={onPick} />
      ))}

      {adding && (
        <div role="status" className="flex min-h-[50px] w-full items-center gap-3 rounded-control px-3.5 py-2 text-lg font-semibold text-cocoa">
          <Spinner />
          <span>{adding} (adding…)</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mb-7 mt-2.5">
        <label htmlFor="rname" className="mb-1 block font-semibold">New restaurant</label>
        <div className="flex gap-2">
          <input
            id="rname"
            type="text"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            disabled={!!adding}
            className="h-12 min-w-0 flex-1 rounded-control border-2 border-mocha bg-[#FFFFFF] px-3 text-lg text-espresso"
          />
          <button type="submit" disabled={!!adding} className="h-12 rounded-control bg-espresso px-4 font-heading font-bold text-white disabled:opacity-60">
            {adding ? "Adding…" : "Add"}
          </button>
        </div>
        {error && <p role="alert" className="mb-0 mt-2 font-semibold text-wrong">{error}</p>}
      </form>

      <h2 className="mb-1.5 mt-0 font-heading text-xl font-bold">Demo menus</h2>
      {demos.map((r) => (
        <RestaurantButton key={r.id} restaurant={r} selected={r.id === selectedId} onPick={onPick} />
      ))}
      <p className="mx-3.5 mb-0 mt-2 text-[17px] text-cocoa">Everyone shares these, so they can't be edited.</p>
    </aside>
  );
}
