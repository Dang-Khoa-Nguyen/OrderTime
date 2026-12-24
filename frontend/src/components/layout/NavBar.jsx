// Top navigation bar: app name, page links and the account area (guest label with Log in / Sign up, or the user's name with Sign out).
// On phones these move into a menu that slides in over the right half of the screen.

// React imports
import { useEffect, useRef, useState } from "react";

// Navigation imports
import { NavLink, useLocation, useNavigate } from "react-router-dom";

// Login and component imports
import { useAuth } from "../../context/AuthContext";
import UpgradeAccountModal from "../models/UpgradeAccountModal";

// ===== Components =====
// Shows the app name, the Play and Menus links, and the account area: guests see "Guest" with Log in and Sign up,
// signed-in users see their name with Sign out.
export default function NavBar() {
    const { user, isAnonymous, signOut } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [showUpgrade, setShowUpgrade] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButton = useRef(null);
    const closeButton = useRef(null);

    // ===== Phone menu =====
    // Closes the phone menu whenever the page changes.
    useEffect(() => setMenuOpen(false), [pathname]);

    // While the phone menu is open: focus its close button, close it on Escape, and give focus back to the menu button after.
    useEffect(() => {
        if (!menuOpen) return;
        closeButton.current?.focus();
        const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
        document.addEventListener("keydown", onKey);
        const opener = menuButton.current;
        return () => {
            document.removeEventListener("keydown", onKey);
            opener?.focus();
        };
    }, [menuOpen]);

    // ===== Handlers =====
    // Signs out and goes to the Welcome page.
    const handleSignOut = async () => {
        await signOut();
        navigate("/welcome", { replace: true });
    };

    // Lets a guest switch to an existing account. The guest's own data is dropped, so ask first.
    const handleGuestSignIn = async () => {
        const ok = window.confirm(
            "Sign in to an existing account?\n\nWhat you made as a guest will not come with you. To keep it, choose \"Sign up\" instead."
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

    // Square account buttons: the main action is filled light, the other is a light outline. Both turn amber on hover.
    const buttonBase = "min-h-[44px] rounded-[2px] px-4 font-heading font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-amber";
    const buttonMain = `${buttonBase} bg-foam text-espresso hover:bg-amber`;
    const buttonOutline = `${buttonBase} border-2 border-foam text-foam hover:border-amber hover:text-amber`;

    // Plain text next to the buttons: "Guest" or the signed-in user's name.
    const labelClass = "max-w-[16ch] truncate font-heading font-semibold text-latte";
    const displayName =
        user?.user_metadata?.full_name || user?.user_metadata?.name || (user?.email || "").split("@")[0] || "Account";

    // The Welcome page has its own full-screen layout, so it has no header.
    if (pathname === "/welcome") return null;

    // The Play and Menus links. `vertical` stacks them for the phone menu.
    const renderLinks = (vertical) => (
        <nav aria-label="Main" className={vertical ? "flex flex-col" : "flex"}>
            <NavLink to="/" end className={linkClass}>Play</NavLink>
            <NavLink to="/menus" className={linkClass}>Menus</NavLink>
        </nav>
    );

    // "Guest" with Log in and Sign up, or the user's name with Sign out. `vertical` stacks them for the phone menu,
    // where pressing a button also closes the menu.
    const renderAccount = (vertical) => {
        const box = vertical ? "flex flex-col items-stretch gap-2.5" : "flex flex-wrap items-center gap-2.5 py-2";
        const then = (fn) => () => {
            setMenuOpen(false);
            fn();
        };
        return isAnonymous ? (
            <div className={box}>
                <span className={`${labelClass} mr-1.5`}>Guest</span>
                <button type="button" onClick={then(handleGuestSignIn)} className={buttonOutline}>
                    Log in
                </button>
                <button type="button" onClick={then(() => setShowUpgrade(true))} className={buttonMain}>
                    Sign up
                </button>
            </div>
        ) : (
            <div className={box}>
                <span data-testid="account-name" title={user.email} className={`${labelClass} mr-1.5`}>{displayName}</span>
                <button type="button" onClick={then(handleSignOut)} className={buttonMain}>
                    Sign out
                </button>
            </div>
        );
    };

    return (
        <header className="bg-espresso text-foam">
            <div className="flex items-center justify-between gap-x-4 px-6 py-1">
                <div className="flex items-center gap-x-4">
                    <span className="font-heading text-xl font-bold py-2">OrderTime</span>
                    {user && <div className="hidden md:flex">{renderLinks(false)}</div>}
                </div>

                {user && <div className="hidden md:flex">{renderAccount(false)}</div>}

                {user && (
                    <button
                        ref={menuButton}
                        type="button"
                        aria-label="Open menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(true)}
                        className="flex h-11 w-11 items-center justify-center rounded-[2px] border-2 border-foam text-foam md:hidden"
                    >
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                            <path d="M4 7h16M4 12h16M4 17h16" />
                        </svg>
                    </button>
                )}
            </div>

            {user && menuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    {/* Dimmed left half: tapping it closes the menu (keyboard users have the close button and Escape). */}
                    <div aria-hidden="true" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-espresso/60" />
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="absolute inset-y-0 right-0 flex w-1/2 min-w-[220px] flex-col gap-6 bg-espresso px-5 py-3 text-foam motion-safe:animate-[menu-in_200ms_ease-out]"
                    >
                        <button
                            ref={closeButton}
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setMenuOpen(false)}
                            className="flex h-11 w-11 items-center justify-center self-end rounded-[2px] border-2 border-foam text-foam"
                        >
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                        {renderLinks(true)}
                        <div className="border-t border-mocha pt-5">{renderAccount(true)}</div>
                    </div>
                </div>
            )}

            {showUpgrade && <UpgradeAccountModal onClose={() => setShowUpgrade(false)} />}
        </header>
    );
}
