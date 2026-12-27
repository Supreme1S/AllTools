"use client";

import { useSyncExternalStore } from "react";

const change = "alltools:view";
function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener(change, refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener(change, refresh);
  };
}

export function useDirectoryView() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return new URLSearchParams(search);
}

export function updateView(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  const next = url.pathname + url.search + url.hash;
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    // Keep the search, category and expanded list when the visitor opens a
    // card and returns. Replace rather than adding a history entry per key.
    window.history.replaceState(null, "", next);
    window.dispatchEvent(new Event(change));
  }
}
