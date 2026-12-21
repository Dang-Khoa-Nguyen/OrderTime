// Settings page: account details and sign out, or sign-up and log-in for guests.
// React and navigation imports
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Icon imports
import { FiLogOut, FiUser, FiLogIn, FiUserPlus } from "react-icons/fi";

// Login and component imports
import { useAuth } from "../context/AuthContext";
import UpgradeAccountModal from "../components/models/UpgradeAccountModal";

// ===== Helpers =====
// Returns the saved username, else the part of the email before "@".
function getUsername(user) {
  return user.user_metadata?.username || (user.email ? user.email.split("@")[0] : "");
}

// ===== Page =====
// Shows different options to guests and to real accounts.
export default function Settings() {
  const { user, isAnonymous, signOut } = useAuth();
  const navigate = useNavigate();
  const [showSignUp, setShowSignUp] = useState(false);
  const [busy, setBusy] = useState(false);

  // ===== Handlers =====
  // Signs out and goes to the login page.
  const handleSignOut = async () => {
    setBusy(true);
    await signOut();
    navigate("/login", { replace: true });
  };

  // Warns that guest data will be lost, then signs out so the guest can log in.
  const handleGuestLogIn = async () => {
    const ok = window.confirm(
      "Logging in will end this guest session and the restaurants you made as a guest will be lost. " +
        "To keep them, press Sign up instead.\n\nContinue to log in?"
    );
    if (!ok) return;
    await handleSignOut();
  };

  const buttonBase =
    "flex items-center justify-center gap-2 w-full rounded-lg px-4 py-2.5 font-medium active:scale-95 transition disabled:opacity-50";

  return (
    <div className="flex justify-center items-start mt-10 px-4 text-white">
      <div className="w-full max-w-md bg-gray-700 border border-gray-600 rounded-xl p-8 flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-center">Settings</h1>

        {isAnonymous ? (
          // Guests: only the two ways to get a real account.
          <>
            <p className="text-sm text-gray-300 text-center">
              You are using OrderTime as a guest. Sign up to keep what you create,
              or log in to an account you already have.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowSignUp(true)}
                className={`${buttonBase} bg-blue-600 hover:bg-blue-700`}
              >
                <FiUserPlus /> Sign up
              </button>
              <button
                onClick={handleGuestLogIn}
                disabled={busy}
                className={`${buttonBase} bg-gray-600 hover:bg-gray-500`}
              >
                <FiLogIn /> Log in
              </button>
            </div>
          </>
        ) : (
          // Real accounts: who you are, and sign out.
          <>
            <div className="flex items-center gap-4 bg-gray-800 border border-gray-600 rounded-lg p-4">
              <div className="w-12 h-12 shrink-0 rounded-full bg-blue-600 flex items-center justify-center text-xl">
                <FiUser />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-xs text-gray-400">Username</p>
                <p className="text-lg font-semibold truncate">{getUsername(user)}</p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              disabled={busy}
              className={`${buttonBase} bg-red-600 hover:bg-red-700`}
            >
              <FiLogOut /> Sign out
            </button>
          </>
        )}
      </div>

      {showSignUp && <UpgradeAccountModal onClose={() => setShowSignUp(false)} />}
    </div>
  );
}
