// icon imports
import { BiSolidFoodMenu } from "react-icons/bi";
import { IoLogoGameControllerB } from "react-icons/io";
import { FiLogOut } from "react-icons/fi";

import {Link, useNavigate} from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function NavBar() {
    const { user, isAnonymous, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate("/login", { replace: true });
    };

    return(
    <div className="flex justify-center w-full ">
    <div className="flex w-full shadow-sm bg-gray-600 rounded-xl px-5 py-3 items-center justify-between text-gray-150 font-manrope">
        <h1 className="text-white text-4xl px-4"> <b className="text-blue-500">Order</b>Time</h1>
        <div className="flex items-center">
            {user && (
                <>
                    <Link to="/" className="flex items-center gap-2 px-2 text-lg mx-5 hover:text-blue-300 transition-full duration-500 hover:-translate-y-1">
                        <IoLogoGameControllerB/> Simulator
                    </Link>
                    <Link to="/menu" className="flex items-center gap-2 px-2 text-lg mx-5 hover:text-blue-300 transition-full duration-500 hover:-translate-y-1">
                        <BiSolidFoodMenu/> Menu
                    </Link>
                    <span className="text-sm text-gray-300 mx-3 hidden sm:inline">
                        {isAnonymous ? "Guest" : user.email}
                    </span>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 px-2 text-lg mx-2 hover:text-red-300 transition-full duration-500 hover:-translate-y-1"
                    >
                        <FiLogOut/> Sign out
                    </button>
                </>
            )}
        </div>
    </div>
    </div>
    )
}