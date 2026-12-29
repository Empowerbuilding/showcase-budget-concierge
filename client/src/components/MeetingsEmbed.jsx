import React, { useMemo } from "react";
import { getTracking } from "../tracking.js";

const s = {
  wrap: {
    marginTop: 24,
    borderRadius: 14,
    overflow: "hidden",
    border: "1px solid #E5E0D8",
    background: "#FFFFFF",
  },
  iframe: {
    width: "100%",
    height: 680,
    border: "none",
    display: "block",
  },
  fallback: {
    padding: "32px 24px",
    textAlign: "center",
  },
  fallbackTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: "#111827",
    fontFamily: "'Inter', sans-serif",
    marginBottom: 10,
  },
  fallbackText: {
    fontSize: 14,
    color: "#6B7280",
    fontFamily: "'Inter', sans-serif",
    lineHeight: 1.6,
    marginBottom: 20,
  },
  fallbackBtn: {
    display: "inline-block",
    padding: "13px 28px",
    borderRadius: 10,
    background: "#C5A572",
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Inter', sans-serif",
    textDecoration: "none",
    transition: "background 0.2s",
  },
};

// The consult link hosted by Aubry Fulgham's calendar (Showcase CRM meeting type "consultation",
// made 12/29/26). Ryan's own link (30-minute-consultation) and his booked consults are unchanged.
const BOOKING_URL = "https://crm.showcasebuilders.com/book/consultation";

// The booking page is on another domain: it cannot read this page's cookies or the stored click,
// so the click is handed over in the address (the booking page reads the same names).
const PASSTHROUGH = ["fbclid", "fbc", "fbp", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

function bookingAddress() {
  const query = new URLSearchParams({ embed: "true" });
  const tracking = getTracking();
  for (const key of PASSTHROUGH) {
    if (tracking[key]) query.set(key, tracking[key]);
  }
  return `${BOOKING_URL}?${query}`;
}

export default function MeetingsEmbed() {
  const src = useMemo(() => bookingAddress(), []);
  return (
    <div style={s.wrap}>
      <iframe
        src={src}
        style={s.iframe}
        title="Book a Design Review with Showcase Builders"
        loading="lazy"
        allow="fullscreen"
      />
    </div>
  );
}
