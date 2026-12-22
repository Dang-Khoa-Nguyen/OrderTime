// Top navigation bar: app name, page links and the account link (guest sign-up or sign out).

// React imports
import { useState } from "react";

// Navigation imports
import { NavLink, useLocation, useNavigate } from "react-router-dom";

// Login and component imports
import { useAuth } from "../../context/AuthContext";
import UpgradeAccountModal from "../models/UpgradeAccountModal";

// ===== Components =====
// Shows the app name, the Play and Menus links, and for guests links to save their progress or sign in to an existing account.
export default function NavBar() {
    const { user, isAnonymous, signOut } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [showUpgrade, setShowUpgrade] = useState(false);

    // ===== Handlers =====
    // Signs out and goes to the Welcome page.
    const handleSignOut = async () => {
        await signOut();
        navigate("/welcome", { replace: true });
    };

    // Lets a guest switch to an existing account. The guest's own data is dropped, so ask first.
    const handleGuestSignIn = async () => {
        const ok = window.confirm(
            "Sign in to an existing account?\n\nWhat you made as a guest will not come with you. To keep it, choose \"Guest: save my progress\" instead."
        );
        if (!ok) return;
        sessionStorage.setItem("welcomeMode", "signin"); // read once by the Welcome page, which opens on the sign-in form
        await signOut();
        navigate("/welcome", { replace: true });
    };

    // The current page's link is amber, the others are light.
    const linkClass = ({ isActive }) =>
        `flex items-center min-h-[44px] px-3 font-heading font-bold ${
            isActive ? "text-amber" : "text-foam hover:text-amber"
        }`;

    const accountClass = "min-h-[44px] px-1 font-heading font-semibold text-foam underline underline-offset-4 hover:text-amber";

    // The Welcome page has its own full-screen layout, so it has no header.
    if (pathname === "/welcome") return null;

    return (
        <header className="bg-espresso text-foam">
            <div className="flex flex-wrap items-center justify-between gap-x-4 px-6 py-1">
                <div className="flex flex-wrap items-center gap-x-4">
                    <span className="font-heading text-xl font-bold py-2">OrderTime</span>
                    {user && (
                        <nav aria-label="Main" className="flex">
                            <NavLink to="/" end className={linkClass}>Play</NavLink>
                            <NavLink to="/menus" className={linkClass}>Menus</NavLink>
                        </nav>
                    )}
                </div>

                {user && (isAnonymous ? (
                    <div className="flex flex-wrap items-center gap-x-5">
                        <button type="button" onClick={() => setShowUpgrade(true)} className={accountClass}>
                            Guest: save my progress
                        </button>
                        <button type="button" onClick={handleGuestSignIn} className={accountClass}>
                            Sign in
                        </button>
                    </div>
                ) : (
                    <button type="button" onClick={handleSignOut} className={accountClass}>
                        Sign out
                    </button>
                ))}
            </div>

            {showUpgrade && <UpgradeAccountModal onClose={() => setShowUpgrade(false)} />}
        </header>
    );
}
