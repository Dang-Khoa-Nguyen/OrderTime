// The Welcome page: what the app is, a one-click guest start, and the sign-in / create-account form.

// React and navigation imports
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

// Login imports
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";

// Component and data imports
import Customer from "../components/game/Customer";
import { CUSTOMERS } from "../components/game/customers";

// ===== Components =====
// Shows the pitch with the four customers on the left and the guest button and account form on the right.
// A visitor who is already signed in is sent straight to the Play page.
export default function Welcome() {
  // Opens on the sign-in form when a guest chose "Sign in" in the header, otherwise on create-account.
  const [signUp, setSignUp] = useState(() => {
    const wantsSignIn = sessionStorage.getItem("welcomeMode") === "signin";
    sessionStorage.removeItem("welcomeMode");
    return !wantsSignIn;
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) return <Navigate to="/" replace />;

  // ===== Handlers =====
  // Creates an account or signs in with the email and password.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      if (signUp) {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        setMessage("Account created. If email confirmation is on, check your inbox, then sign in.");
        setSignUp(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        navigate("/", { replace: true });
      }
    } catch (err) {
      setMessage(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  // Starts an anonymous guest session and opens the Play page.
  const handleGuest = async () => {
    setMessage(null);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      navigate("/", { replace: true });
    } catch (err) {
      setMessage(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const formTitle = signUp ? "Create an account" : "Sign in";
  const fieldClass = "h-[50px] w-full box-border rounded-control border-2 border-mocha bg-[#FFFFFF] px-3 text-lg text-espresso";

  return (
    <div className="flex min-h-screen flex-wrap bg-roast text-foam">
      <section className="flex min-w-0 flex-[1.35_1_min(100%,480px)] flex-col overflow-hidden">
        <div className="flex-1 p-[clamp(20px,3.6vw,48px)] pb-8">
          <span className="font-heading text-[22px] font-extrabold tracking-tight">OrderTime</span>
          <h1 className="mb-0 mt-[clamp(28px,5vw,64px)] font-heading text-[clamp(36px,5vw,64px)] font-extrabold leading-[1.02] tracking-tighter [text-wrap:balance]">
            Practise taking orders before your first shift
          </h1>
          <p className="mb-0 mt-[18px] max-w-[30em] text-[clamp(18px,1.8vw,22px)]">
            A customer walks up and says their order out loud. You type what you heard, one item at a time.
          </p>
        </div>
        <div aria-hidden="true" className="flex items-end justify-center gap-[2%] px-[clamp(12px,3vw,40px)]">
          {CUSTOMERS.map((c, i) => (
            <div key={c.id} className="min-w-0 max-w-[170px] flex-[1_1_0]">
              <Customer customer={c} talking={i === 1} />
            </div>
          ))}
        </div>
        <div className="border-t-[10px] border-counterTop bg-counter px-5 py-4 text-center text-[19px] font-semibold text-white">
          Arthur, Sophie, Rose and Leo each have their own voice
        </div>
      </section>

      <section aria-label="Get started" className="box-border flex min-w-0 flex-[1_1_min(100%,400px)] flex-col justify-center bg-[#FFFFFF] p-[clamp(24px,4vw,56px)] text-espresso">
        <div className="mx-auto w-full max-w-[420px]">
          <h2 className="m-0 font-heading text-[32px] font-extrabold leading-[1.15] tracking-tight">Start now</h2>
          <p className="mb-[18px] mt-2 text-cocoa">No sign-up needed. You can make an account later and keep everything.</p>
          <button
            type="button"
            onClick={handleGuest}
            disabled={busy}
            className="flex h-[60px] w-full items-center justify-center rounded-control bg-amber font-heading text-xl font-bold text-espresso disabled:opacity-60"
          >
            Continue as a guest
          </button>

          <div className="mt-8 border-t border-line pt-7">
            <h2 className="mb-4 mt-0 font-heading text-[22px] font-bold tracking-tight">{formTitle}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div>
                <label htmlFor="email" className="mb-1 block font-semibold">Email</label>
                <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="pw" className="mb-1 block font-semibold">Password</label>
                <input id="pw" type="password" required minLength={6} autoComplete={signUp ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} />
              </div>
              {message && <p role="status" className="m-0 font-semibold text-link">{message}</p>}
              <button type="submit" disabled={busy} className="mt-1 h-[54px] rounded-control bg-espresso font-heading text-lg font-bold text-white disabled:opacity-60">
                {busy ? "Please wait…" : formTitle}
              </button>
            </form>
            <p className="mb-0 mt-3.5">
              {signUp ? "Already have an account?" : "New to OrderTime?"}{" "}
              <button
                type="button"
                onClick={() => { setSignUp((v) => !v); setMessage(null); }}
                className="border-0 bg-transparent px-1 py-2.5 text-lg font-bold text-link underline underline-offset-[3px]"
              >
                {signUp ? "Sign in" : "Create an account"}
              </button>
            </p>
            <p className="mb-0 mt-2 text-[17px] text-cocoa">Your restaurants are private to you. An account also lets you upload 2 menu photos.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
