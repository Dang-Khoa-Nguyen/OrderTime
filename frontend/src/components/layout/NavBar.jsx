// Top navigation bar; the page links appear only when logged in.
// Icon imports
import { BiSolidFoodMenu } from "react-icons/bi";
import { IoLogoGameControllerB } from "react-icons/io";
import { FiSettings } from "react-icons/fi";

// Navigation imports
import { Link } from "react-router-dom";

// Login imports
import { useAuth } from "../../context/AuthContext";

// ===== Components =====
// Shows the app name and links to Simulator, Menu and Settings.
export default function NavBar() {
    const { user } = useAuth();

    const linkStyle =
        "flex items-center gap-2 px-2 text-lg text-gray-300 mx-5 hover:text-blue-300 transition-full duration-500 hover:-translate-y-1";

    return(
    <div className="flex justify-center w-full ">
    <div className="flex w-full shadow-sm bg-gray-600 rounded-xl px-5 py-3 items-center justify-between text-gray-150 font-manrope">
        <h1 className="text-white text-4xl px-4"> <b className="text-blue-500">Order</b>Time</h1>
        <div className="flex items-center">
            {user && (
                <>
                    <Link to="/" className={linkStyle}>
                        <IoLogoGameControllerB/> Simulator
                    </Link>
                    <Link to="/menu" className={linkStyle}>
                        <BiSolidFoodMenu/> Menu
                    </Link>
                    <Link to="/settings" className={linkStyle}>
                        <FiSettings/> Settings
                    </Link>
                </>
            )}
        </div>
    </div>
    </div>
    )
}
