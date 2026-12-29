// Checks of server/tracking.js (pure functions): run with `node test_tracking.mjs`
import assert from "node:assert/strict";
import { leadTracking, clientNetwork } from "./server/tracking.js";

const req = (headers = {}, remote = "172.18.0.5") => ({ headers, socket: { remoteAddress: remote } });
const GOOD = { fbclid: "IwAR0abc-DEF_123", fbc: "fb.1.1770000000000.IwAR0abc-DEF_123", fbp: "fb.1.1769999999999.1234567890",
  utm_source: "facebook", utm_medium: "paid", utm_campaign: "spring | hill country", utm_content: "ad-1", utm_term: null };
const net = { client_ip_address: "70.122.50.51", client_user_agent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15" };

// 1. Everything the page sends is forwarded, with the visitor's own address and browser
const full = leadTracking(req({ "x-forwarded-for": "70.122.50.51", "user-agent": net.client_user_agent }), GOOD);
assert.deepEqual(full, { fbclid: GOOD.fbclid, fbc: GOOD.fbc, fbp: GOOD.fbp, utm_source: "facebook", utm_medium: "paid",
  utm_campaign: "spring | hill country", utm_content: "ad-1", ...net });

// 2. Nothing sent by the page, no cookies: only the address and the browser
assert.deepEqual(leadTracking(req({ "x-forwarded-for": "70.122.50.51", "user-agent": "UA" }), undefined), { client_ip_address: "70.122.50.51", client_user_agent: "UA" });
assert.deepEqual(leadTracking(req({ "x-forwarded-for": "70.122.50.51", "user-agent": "UA" }), "junk"), { client_ip_address: "70.122.50.51", client_user_agent: "UA" });

// 3. Meta cookies read from the page's own request when the body has none
const fromCookie = leadTracking(req({ "x-forwarded-for": "1.2.3.4", "user-agent": "UA", cookie: `_other=x; _fbp=${GOOD.fbp}; _fbc=${GOOD.fbc}` }), {});
assert.equal(fromCookie.fbp, GOOD.fbp);
assert.equal(fromCookie.fbc, GOOD.fbc);

// 4. Wrong or empty shapes are dropped, not passed on
const bad = leadTracking(req({ "x-forwarded-for": "1.2.3.4", "user-agent": "UA" }), { fbp: "anything", fbc: "fb.1.x", utm_source: "   ", fbclid: 42, phone: "5125550000", metadata: { a: 1 } });
assert.deepEqual(bad, { client_ip_address: "1.2.3.4", client_user_agent: "UA" });

// 5. Control characters and over-long values are made safe
const dirty = leadTracking(req({ "x-forwarded-for": "1.2.3.4", "user-agent": "UA" }), { utm_term: "a\u0000b\n c", utm_campaign: "x".repeat(5000) });
assert.equal(dirty.utm_term, "a b  c"); // each control character becomes one space
assert.equal(dirty.utm_campaign.length, 1024);

// 6. Address reading behind the proxy
assert.equal(clientNetwork(req({ "x-forwarded-for": " 70.122.50.51 ", "user-agent": "UA" })).client_ip_address, "70.122.50.51");
assert.equal(clientNetwork(req({ "x-forwarded-for": "70.122.50.51, 172.18.0.1", "user-agent": "UA" })).client_ip_address, "70.122.50.51");
assert.equal(clientNetwork(req({ "cf-connecting-ip": "207.49.196.184", "x-forwarded-for": "172.64.0.1", "user-agent": "UA" })).client_ip_address, "207.49.196.184");
assert.equal(clientNetwork(req({ "x-real-ip": "107.116.157.10", "user-agent": "UA" })).client_ip_address, "107.116.157.10");
assert.equal(clientNetwork(req({ "user-agent": "UA" }, "::ffff:8.8.8.8")).client_ip_address, "8.8.8.8");
assert.equal(clientNetwork(req({ "user-agent": "UA" }, "2606:4700::6810:1")).client_ip_address, "2606:4700::6810:1");
assert.equal(clientNetwork(req({ "x-forwarded-for": "unknown", "user-agent": "UA" })).client_ip_address, null);
assert.equal(clientNetwork(req({})).client_user_agent, null);

console.log("tracking.js: all 6 checks passed");
