import { createClient } from "@supabase/supabase-js";

// The one shared Supabase client for the whole app.
// Only the public URL and publishable (anon) key belong here — never a secret/service_role key.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// If auth isn't configured the app still works, just without login.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: true, // keep the session across refreshes (localStorage)
          autoRefreshToken: true,
          detectSessionInUrl: true, // finish the OAuth redirect on page load
          flowType: "pkce",
        },
      })
    : null;

if (!supabase && import.meta.env.DEV) {
  console.warn("Supabase auth disabled: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local");
}

/** Current access token, read fresh from the session at call time (null when logged out). */
export async function getAccessToken() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
