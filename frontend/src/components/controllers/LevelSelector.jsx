// Buttons for picking the game level.
// Game data imports
import { LEVELS } from "../game/levels";

// ===== Components =====
// Shows one button per level and highlights the selected one.
export default function LevelSelector({ level, setLevel }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Game level">
      {LEVELS.map((l) => {
        const selected = l.id === level;
        return (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setLevel(l.id)}
            className={`flex flex-col items-center rounded-xl px-3 py-2 border transition active:scale-95 ${
              selected
                ? "bg-amber-500/20 border-amber-400 text-white"
                : "bg-white/5 border-gray-500 text-gray-300 hover:bg-white/10"
            }`}
          >
            <span className="text-sm font-semibold">{l.name}</span>
            <span className="text-[11px] text-gray-400">{l.description}</span>
          </button>
        );
      })}
    </div>
  );
}
