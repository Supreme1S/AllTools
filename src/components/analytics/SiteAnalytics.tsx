"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

function redact(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.hostname !== "alltools.tools") return null;

  // Keep page paths and referrers useful without collecting catalog search terms.
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={redact} />;
}
