// icon imports
import { BiSolidFoodMenu } from "react-icons/bi";
import { IoLogoGameControllerB } from "react-icons/io";
import { FiLogOut } from "react-icons/fi";

import { useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import UpgradeAccountModal from "../models/UpgradeAccountModal";

export default function NavBar() {
    const { user, isAnonymous, signOut } = useAuth();
    const navigate = useNavigate();
    const [showUpgrade, setShowUpgrade] = useState(false);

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
                    <Link to="/" className="flex items-center gap-2 px-2 text-lg text-gray-300 mx-5 hover:text-blue-300 transition-full duration-500 hover:-translate-y-1">
                        <IoLogoGameControllerB/> Simulator
                    </Link>
                    <Link to="/menu" className="flex items-center gap-2 px-2 text-lg text-gray-300 mx-5 hover:text-blue-300 transition-full duration-500 hover:-translate-y-1">
                        <BiSolidFoodMenu/> Menu
                    </Link>
                    <span className="text-sm text-gray-300 mx-3 hidden sm:inline">
                        {isAnonymous ? "Guest" : user.email}
                    </span>
                    {isAnonymous && (
                        <button
                            onClick={() => setShowUpgrade(true)}
                            className="text-sm bg-blue-600 hover:bg-blue-700 active:scale-95 transition rounded-lg px-3 py-1.5 mx-2 text-white"
                        >
                            Create account
                        </button>
                    )}
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 px-2 text-lg mx-2 hover:bg-red-600 active:scale-95 transition rounded-lg px-3 py-1.5 text-white transition-full duration-300"
                    >
                        <FiLogOut/> Sign out
                    </button>
                </>
            )}
        </div>
    </div>
    {showUpgrade && (
        <UpgradeAccountModal onClose={() => setShowUpgrade(false)} />
    )}
    </div>
    )
}