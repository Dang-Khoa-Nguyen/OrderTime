// Shares the logged-in user with the whole app and keeps it in step with Supabase.
// React imports
import { createContext, useContext, useEffect, useState } from "react";

// Login client imports
import { supabase } from "../lib/supabaseClient";

// Cache imports
import { clearMenuCache } from "../utils/menuCache";

const AuthContext = createContext(null);

// ===== Provider =====
// Loads the session, listens for changes and provides user, guest flag and signOut.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load the current session on first render...
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // ...and keep it in sync on login / logout / token refresh.
    // A different user can see different menus, so the menu cache is emptied when someone signs in or out.
    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") clearMenuCache();
      setSession(newSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Ends the current session.
  const signOut = () => supabase.auth.signOut();

  const value = {
    session,
    user: session?.user ?? null,
    isAnonymous: session?.user?.is_anonymous ?? false,
    loading,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ===== Hooks =====
// Reads the auth state; throws if used outside AuthProvider.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
