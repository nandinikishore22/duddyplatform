"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext({ user: null, loading: true, signOut: async () => {} });

// Session state for the browser. The session itself is an httpOnly cookie; this
// only mirrors "who is signed in" so the UI can gate contact and clone actions.
export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { user: null }))
      .catch(() => ({ user: null }))
      .then((data) => {
        if (!cancelled) setState({ user: data.user, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setState({ user: null, loading: false });
  }, []);

  return <AuthContext.Provider value={{ ...state, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

// Path to the sign-in page that returns to the current page (optionally reopening an action).
export function loginHref(action) {
  const here = window.location.pathname + (action ? `?action=${action}` : window.location.search);
  return `/login?next=${encodeURIComponent(here)}`;
}
