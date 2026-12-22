// The right-hand panel before a round: choose a menu and a level, then press Start order.

// Game data imports
import { LEVELS } from "./levels";

// ===== Components =====
// Shows the menu dropdown, the dishes on that menu, the level choices and the Start order button.
export default function SetupPanel({ restaurants, restaurantId, onPickRestaurant, menuItems, level, onPickLevel, onStart, loading, error }) {
  return (
    <div className="flex flex-1 flex-col gap-[22px]">
      <div>
        <label htmlFor="menu" className="mb-2 block font-heading text-xl font-bold">Restaurant menu</label>
        <select
          id="menu"
          value={restaurantId}
          onChange={(e) => onPickRestaurant(e.target.value)}
          className="h-[50px] w-full rounded-control border-2 border-mocha bg-[#FFFFFF] px-3 text-lg font-semibold text-espresso"
        >
          <option value={0}>Choose a menu</option>
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        {restaurantId !== 0 && (
          <p className="mb-0 mt-2.5 text-[17px] text-cocoa">
            On this menu: {menuItems.length ? menuItems.join(", ") : "no items yet"}
          </p>
        )}
      </div>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-1 p-0 font-heading text-xl font-bold">Level</legend>
        {LEVELS.map((l) => (
          <label key={l.id} className="flex cursor-pointer items-start gap-3 border-b border-line py-3">
            <input
              type="radio"
              name="level"
              checked={level === l.id}
              onChange={() => onPickLevel(l.id)}
              className="m-0 mt-0.5 h-[22px] w-[22px] flex-none accent-link"
            />
            <span><strong className="font-bold">{l.name}</strong><br />{l.description}</span>
          </label>
        ))}
      </fieldset>

      {error && <p role="alert" className="m-0 font-semibold text-wrong">{error}</p>}

      <button
        type="button"
        onClick={onStart}
        disabled={loading}
        className="mt-auto h-[60px] rounded-control bg-amber font-heading text-xl font-bold text-espresso disabled:opacity-60"
      >
        {loading ? "Getting an order…" : "Start order"}
      </button>
    </div>
  );
}
