// Click attribution for the Showcase CRM and the Meta Conversions API.
// The landing address (fbclid + utm_*) is kept for this tab; the Meta cookies are read when a lead is sent.

const STORE_KEY = "showcase_concierge_tracking";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const MAX_LEN = 1024;

// Keeps working when the browser blocks storage (the chat is one page, so memory is enough)
let inMemory = null;

function readCookie(name) {
  const match = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  if (!match) return null;
  try { return decodeURIComponent(match[1]); } catch { return null; }
}

function load() {
  if (inMemory) return inMemory;
  try { inMemory = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null"); } catch { inMemory = null; }
  return inMemory;
}

function save(value) {
  inMemory = value;
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(value)); } catch { /* kept in memory */ }
}

/** Called once when the app starts: remembers the click that brought this tab here. */
export function captureTracking() {
  const params = new URLSearchParams(window.location.search);
  const next = { ...(load() || {}) };

  const fbclid = params.get("fbclid");
  if (fbclid && fbclid !== next.fbclid) {
    next.fbclid = fbclid.slice(0, MAX_LEN);
    next.fbclidAt = Date.now(); // arrival time of the click: the time inside fbc
  }
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) next[key] = value.trim().slice(0, MAX_LEN);
  }
  save(next);
  return next;
}

/** What goes out with a lead: the landing click and the Meta cookies as they are right now. */
export function getTracking() {
  const stored = load() || {};
  const utm = {};
  for (const key of UTM_KEYS) utm[key] = stored[key] || null;
  return {
    fbclid: stored.fbclid || null,
    fbc: readCookie("_fbc") || (stored.fbclid ? `fb.1.${stored.fbclidAt || Date.now()}.${stored.fbclid}` : null),
    fbp: readCookie("_fbp"),
    ...utm,
  };
}
