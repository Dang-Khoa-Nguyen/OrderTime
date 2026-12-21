// Minus and plus control for the voice pitch. Not used by any page at the moment.
// Component imports
import IncreaseButton from "../common/IncreaseButton";
import DecreaseButton from "../common/DecreaseButton";

// ===== Components =====
// Shows the current voice pitch between the two buttons.
export default function VoiceController({newPitch, decreaseTone, increaseTone}) {
    return(
        <div className="flex items-center gap-2 bg-white/10 border border-amber-500 rounded-xl px-4 py-2.5 w-1/2">
            <span className="text-white/50 text-xs flex-1">Voice</span>
            <DecreaseButton decrease={decreaseTone} />
            <span className="text-white font-medium w-7 text-center">{newPitch.toFixed(1)}</span>
            <IncreaseButton increase={increaseTone} />
        </div>
    );
}