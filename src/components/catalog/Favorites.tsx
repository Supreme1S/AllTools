"use client";

import { Count } from "@/components/Motion";
import { useSyncExternalStore } from "react";
import { Star } from "lucide-react";
import { updateView } from "@/hooks/useDirectoryView";
import styles from "./Favorites.module.css";

const key = "alltools:favorites:v1";
const empty = new Set<string>();
let saved = empty;
let temporary = false;
const listeners = new Set<() => void>();

function canonical(slug: string) {
  if (slug === "adspower") return "ads-power";
  if (slug === "octobrowser") return "octo-browser";
  return slug;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function read() {
  if (temporary) return;
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    temporary = true;
    return;
  }
  try {
    const data: unknown = raw ? JSON.parse(raw) : [];
    saved = new Set(Array.isArray(data) ? data.filter((s) => typeof s === "string").map(canonical) : []);
  } catch {
    saved = empty;
  }
}

function sync(event: StorageEvent) {
  if (event.key !== key && event.key !== null) return;
  read();
  notify();
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    read();
    window.addEventListener("storage", sync);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", sync);
  };
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, () => saved, () => empty);
}

function toggle(slug: string) {
  read();
  const next = new Set(saved);
  if (!next.delete(slug)) next.add(slug);
  saved = next;
  if (!temporary) {
    try {
      localStorage.setItem(key, JSON.stringify([...saved]));
    } catch {
      temporary = true;
    }
  }
  notify();
}

export function FavoriteButton({ slug, name, mode = "card" }: {
  slug: string;
  name: string;
  mode?: "card" | "tier" | "detail";
}) {
  const id = canonical(slug);
  const added = useFavorites().has(id);
  const action = added ? "Убрать из избранного" : "Добавить в избранное";
  return <button type="button" className={mode === "detail" ? `tab ${styles.filter}` : `${styles.star} ${styles[mode]}`}
    aria-label={`${action}: ${name}`} aria-pressed={added} data-tip={action}
    onClick={() => toggle(id)}>
    <Star size={18} fill={added ? "currentColor" : "none"} aria-hidden />
    {mode === "detail" && (added ? "В избранном" : "В избранное")}
  </button>;
}

export function FavoriteFilter({ count, active, reset = {} }: {
  count: number;
  active: boolean;
  reset?: Record<string, string | null>;
}) {
  const limited = useTemporary();
  return <button type="button" className={`tab ${styles.filter} ${active ? "tab-active" : ""}`}
    aria-pressed={active} onClick={() => updateView({ ...reset, saved: active ? null : "1", show: null })}>
    <Star size={16} fill={active ? "currentColor" : "none"} aria-hidden />
    <span aria-live="polite">Избранное (<Count value={count} />)</span>
    {limited && count > 0 && <small>Только до перезагрузки</small>}
  </button>;
}

function useTemporary() {
  return useSyncExternalStore(subscribe, () => temporary, () => false);
}

export function FavoritesHint({ count, section = false }: { count: number; section?: boolean }) {
  const limited = useTemporary();
  return <div className="section-search-summary" role="status">
    {!count && (section ? "В этом разделе пока нет избранного. " : "Здесь пока пусто. ")}
    {!count && "Чтобы добавить сервис, вернитесь к списку и нажмите на звезду. "}
    {limited ? "Хранилище недоступно. Изменения действуют до перезагрузки." : "Избранное хранится в этом браузере."}
    {!count && <button type="button" className={styles.returnButton} onClick={() => updateView({ saved: null, show: null })}>К списку</button>}
  </div>;
}
