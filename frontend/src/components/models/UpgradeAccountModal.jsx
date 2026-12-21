// Dialog that upgrades a guest to a permanent account.
// React imports
import { useEffect, useState } from "react";

// Login imports
import { supabase } from "../../lib/supabaseClient";

// ===== Helpers =====
// Turns a Supabase error into plain words, since some of its messages are confusing
// (for guests it can print an empty address: 'Email address "" is invalid').
function friendlyError(err) {
  const text = err.message || "Something went wrong";
  switch (err.code) {
    case "email_address_invalid":
      return "Supabase rejected this email address. Use a real, working email (not a made-up one like a@a.com or test@example.com).";
    case "email_exists":
    case "user_already_exists":
      return "That email already has an account. Use a different email, or sign out and sign in (guest data will not carry over).";
    case "over_email_send_rate_limit":
      return "Too many emails were sent. Wait a minute and try again.";
    case "weak_password":
      return "That password is too weak. Try a longer one.";
    case "same_password":
      return "Choose a different password.";
    default:
      return /already.*registered/i.test(text)
        ? "That email already has an account. Use a different email, or sign out and sign in (guest data will not carry over)."
        : text;
  }
}

// ===== Components =====
// Form that turns a guest into a real account by adding an email and password
// to the same user, so everything they own stays theirs.
export default function UpgradeAccountModal({ onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // null | "active" | "confirm-email"

  // Esc closes the form.
  useEffect(() => {
    // Closes the form when Escape is pressed.
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // ===== Handlers =====
  // Saves the email and password, then refreshes the login or asks to confirm by email.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (password !== confirm) {
      setMessage("The passwords don't match.");
      return;
    }

    setBusy(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.updateUser(
        { email: cleanEmail, password },
        { emailRedirectTo: window.location.origin }
      );
      if (error) throw error;

      // If email confirmation is on in Supabase, the account only becomes permanent
      // after the player clicks the link we just emailed ("new_email" stays set until then).
      const pending = Boolean(data.user?.new_email);
      // Get a new token now, so the server stops treating this user as a guest.
      if (!pending) await supabase.auth.refreshSession();
      setDone(pending ? "confirm-email" : "active");
    } catch (err) {
      setMessage(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create account"
        className="w-full max-w-sm bg-gray-700 border border-gray-600 rounded-xl p-6 text-white"
      >
        {done ? (
          <div className="flex flex-col gap-4 text-center">
            <h2 className="text-xl font-semibold">
              {done === "active" ? "Account created!" : "Check your inbox"}
            </h2>
            <p className="text-sm text-gray-300">
              {done === "active"
                ? "You can now sign in with this email and password. Everything you created as a guest is kept."
                : `We sent a confirmation link to ${email}. Click it to finish. You can keep using the app meanwhile, and your data is kept.`}
            </p>
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-700 active:scale-95 transition rounded-lg px-4 py-2 font-medium"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-semibold text-center">Create your account</h2>
              <p className="text-xs text-gray-400 text-center mt-1">
                Keep what you made as a guest. Guest data is deleted after 24 hours.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400" htmlFor="upgrade-email">Email</label>
              <input
                id="upgrade-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg px-3 py-2 text-gray-800 bg-white"
                placeholder="you@example.com"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400" htmlFor="upgrade-password">Password</label>
              <input
                id="upgrade-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-lg px-3 py-2 text-gray-800 bg-white"
                placeholder="At least 6 characters"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400" htmlFor="upgrade-confirm">Confirm password</label>
              <input
                id="upgrade-confirm"
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="rounded-lg px-3 py-2 text-gray-800 bg-white"
              />
            </div>

            {message && <p className="text-sm text-yellow-300 text-center">{message}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-gray-500 text-gray-300 hover:bg-white/5 active:scale-95 transition rounded-lg px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 bg-blue-600 hover:bg-blue-700 active:scale-95 transition rounded-lg px-4 py-2 font-medium disabled:opacity-50"
              >
                {busy ? "Please wait..." : "Create account"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
