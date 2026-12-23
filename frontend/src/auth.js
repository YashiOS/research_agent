import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase.js";

// OAuth errors come back in the URL (?error=…&error_description=… or in the #hash).
function readUrlError() {
  const search = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const desc =
    search.get("error_description") || hash.get("error_description") || search.get("error") || hash.get("error");
  if (!desc) return "";

  // Remove the error params so a refresh doesn't show it again.
  const clean = new URL(window.location.href);
  ["error", "error_code", "error_description"].forEach((k) => clean.searchParams.delete(k));
  clean.hash = "";
  window.history.replaceState(null, "", clean.pathname + clean.search);
  return desc.replace(/\+/g, " ");
}

function profileOf(user) {
  if (!user) return null;
  const m = user.user_metadata || {};
  return {
    name: m.full_name || m.name || user.email || "Signed in",
    email: user.email || "",
    avatar: m.avatar_url || m.picture || "",
  };
}

// Read once at module load (not in render, which StrictMode runs twice).
const initialUrlError = supabase ? readUrlError() : "";

export function useAuth() {
  const enabled = Boolean(supabase);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(enabled); // restoring the session on first load
  const [busy, setBusy] = useState(false); // sign-in / sign-out in progress
  const [error, setError] = useState(initialUrlError);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error: err }) => {
        if (!active) return;
        if (err) setError(err.message);
        setUser(data.session?.user ?? null);
      })
      .finally(() => active && setLoading(false));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return;
    setError("");
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    // On success the browser navigates to Google, so only failures land here.
    if (err) {
      setError(err.message || "Couldn't start Google sign-in.");
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setError("");
    setBusy(true);
    const { error: err } = await supabase.auth.signOut();
    if (err) setError(err.message || "Couldn't sign out.");
    setBusy(false);
  }, []);

  return {
    enabled,
    user,
    profile: profileOf(user),
    loading,
    busy,
    error,
    clearError: () => setError(""),
    signInWithGoogle,
    signOut,
  };
}
