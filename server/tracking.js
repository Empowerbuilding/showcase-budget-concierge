import { isIP } from "node:net";

// What this server forwards to the Showcase CRM about the click and the browser.
// Only the fields below leave this server, each cut to a safe length.

const FIELDS = {
  fbclid: 1024,
  fbc: 1024,
  fbp: 128,
  utm_source: 512,
  utm_medium: 512,
  utm_campaign: 1024,
  utm_content: 1024,
  utm_term: 512,
};
const FBP_FORMAT = /^fb\.1\.\d+\.\d+$/;
const FBC_FORMAT = /^fb\.1\.\d+\.\S+$/;

function clean(value, max) {
  if (typeof value !== "string") return null;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return text ? text.slice(0, max) : null;
}

function cookie(req, name) {
  const match = String(req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  if (!match) return null;
  try { return decodeURIComponent(match[1]); } catch { return null; }
}

/** The visitor's own address and browser, as the proxy in front of this server saw them. */
export function clientNetwork(req) {
  const headers = req.headers;
  const forwarded = String(headers["x-forwarded-for"] || "").split(",")[0].trim();
  const raw = String(headers["cf-connecting-ip"] || forwarded || headers["x-real-ip"] || req.socket?.remoteAddress || "")
    .trim()
    .replace(/^::ffff:/i, "");
  return {
    client_ip_address: isIP(raw) ? raw : null,
    client_user_agent: clean(headers["user-agent"], 512),
  };
}

/**
 * The tracking sent by the page, checked, plus the visitor's address and browser.
 * Without this the CRM only sees this server (its own address and "node" as the browser).
 */
export function leadTracking(req, sent) {
  const out = {};
  const input = sent && typeof sent === "object" ? sent : {};
  for (const [field, max] of Object.entries(FIELDS)) {
    const value = clean(input[field], max);
    if (value) out[field] = value;
  }
  // A Meta cookie that did not arrive in the body is read from the request the page made
  if (!FBP_FORMAT.test(out.fbp || "")) {
    const fbp = cookie(req, "_fbp");
    if (FBP_FORMAT.test(fbp || "")) out.fbp = fbp;
    else delete out.fbp;
  }
  if (!FBC_FORMAT.test(out.fbc || "")) {
    const fbc = cookie(req, "_fbc");
    if (FBC_FORMAT.test(fbc || "")) out.fbc = fbc;
    else delete out.fbc;
  }
  return { ...out, ...clientNetwork(req) };
}
