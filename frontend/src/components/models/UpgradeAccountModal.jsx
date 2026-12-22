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

  const fieldClass = "h-[50px] w-full box-border rounded-control border-2 border-mocha bg-[#FFFFFF] px-3 text-lg text-espresso";
  const labelClass = "mb-1 block font-semibold";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create account"
        className="box-border max-h-full w-full max-w-[480px] overflow-y-auto rounded-panel bg-[#FFFFFF] p-[30px] text-espresso"
      >
        {done ? (
          <div className="flex flex-col gap-4">
            <h2 className="m-0 font-heading text-[28px] font-extrabold leading-[1.15] tracking-tight">
              {done === "active" ? "Account created!" : "Check your inbox"}
            </h2>
            <p className="m-0">
              {done === "active"
                ? "You can now sign in with this email and password. Everything you created as a guest is kept."
                : `We sent a confirmation link to ${email}. Click it to finish. You can keep using the app meanwhile, and your data is kept.`}
            </p>
            <button onClick={onClose} className="h-[54px] rounded-control bg-amber font-heading text-lg font-bold text-espresso">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div>
              <h2 className="m-0 font-heading text-[28px] font-extrabold leading-[1.15] tracking-tight">Create your account</h2>
              <p className="mb-0 mt-2 text-cocoa">
                Keep what you made as a guest. Guest data is deleted after 24 hours.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="upgrade-email">Email</label>
              <input id="upgrade-email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
            </div>

            <div>
              <label className={labelClass} htmlFor="upgrade-password">Password (at least 6 characters)</label>
              <input id="upgrade-password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} />
            </div>

            <div>
              <label className={labelClass} htmlFor="upgrade-confirm">Confirm password</label>
              <input id="upgrade-confirm" type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={fieldClass} />
            </div>

            {message && <p role="alert" className="m-0 font-semibold text-wrong">{message}</p>}

            <div className="flex flex-wrap gap-2.5">
              <button type="submit" disabled={busy} className="h-[54px] flex-[1_1_170px] rounded-control bg-amber font-heading text-lg font-bold text-espresso disabled:opacity-60">
                {busy ? "Please wait…" : "Create account"}
              </button>
              <button type="button" onClick={onClose} className="h-[54px] flex-[1_1_130px] rounded-control border-2 border-mocha bg-[#FFFFFF] font-heading text-lg font-bold text-espresso">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
