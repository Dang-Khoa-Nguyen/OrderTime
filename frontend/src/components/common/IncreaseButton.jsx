// Icon button that raises a value.
// Icon imports
import { FaPlus } from "react-icons/fa";

// ===== Components =====
// Calls increase when clicked.
export default function IncreaseButton({increase}) {
    return(
    <div className="w-5 h-4 cursor-pointer" onClick={increase}>
        <FaPlus/>
    </div>
    )
}