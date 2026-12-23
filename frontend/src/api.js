// Thin client for the FastAPI backend in main.py.
// Requests go to /api/* and are proxied by Vite to the backend (see vite.config.js).
import { getAccessToken } from "./supabase.js";

const BASE = import.meta.env.VITE_API_BASE || "/api";

// Adds "Authorization: Bearer <token>" when logged in. The token is read from
// supabase.auth.getSession() at request time, so it's always the current one.
async function withAuth(headers = {}) {
  const token = await getAccessToken();
  return token ? { ...headers, Authorization: `Bearer ${token}` } : headers;
}

export const QUERY_MIN = 10;
export const QUERY_MAX = 300;

export async function checkHealth(signal) {
  const res = await fetch(`${BASE}/health`, { headers: await withAuth(), signal });
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

/**
 * POST /research  { query }  ->  { report: string, sources: {title, url}[] }
 */
export async function runResearch(query, signal) {
  let res;
  try {
    res = await fetch(`${BASE}/research`, {
      method: "POST",
      headers: await withAuth({ "Content-Type": "application/json" }),
      body: JSON.stringify({ query }),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Can't reach the research server. Check your connection and try again.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok) {
    throw new Error(describeError(res.status, data));
  }
  if (!data || typeof data.report !== "string") {
    throw new Error("The server returned an unexpected response.");
  }
  return { report: data.report, sources: Array.isArray(data.sources) ? data.sources : [] };
}

function describeError(status, data) {
  const detail = data?.detail;
  if (status === 422 && Array.isArray(detail)) {
    return detail.map((d) => d.msg).join(" · ") || "Invalid query.";
  }
  if (typeof detail === "string") return detail;
  if (status === 502 || status === 503 || status === 504) {
    return "Research server is unavailable. Make sure FastAPI is running.";
  }
  return `Request failed (${status}).`;
}
