// Icon button that lowers a value.
// Icon imports
import { FaMinus } from "react-icons/fa";

// ===== Components =====
// Calls decrease when clicked.
export default function DecreaseButton({decrease}) {
    return(
    <div className="w-5 h-4 cursor-pointer" onClick={decrease}>
        <FaMinus/>
    </div>
    )
}