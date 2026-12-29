"use client";

import { Count } from "@/components/Motion";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { Comparison } from "./Comparison";
import styles from "@/app/ai/ai-directory.module.css";
import ui from "./Comparison.module.css";

type Choice = { slug: string; name: string };
const LIMIT = 10;
const key = "alltools:compare:v1";
const Context = createContext<{ selected: Choice[]; toggle: (item: Choice) => void } | null>(null);

function restore(): Choice[] {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(key) || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((s) => typeof s?.slug === "string" && typeof s.name === "string" && s.slug.length <= 160).slice(0, LIMIT);
  } catch { return []; }
}

function persist(items: Choice[]) {
  try { sessionStorage.setItem(key, JSON.stringify(items)); } catch { /* Memory still works. */ }
}

export function CompareButton({ slug, name, mode = "card" }: Choice & { mode?: "card" | "tier" | "detail" }) {
  const state = useContext(Context);
  if (!state) return null;
  const id = slug === "adspower" ? "ads-power" : slug === "octobrowser" ? "octo-browser" : slug;
  const active = state.selected.some((entry) => entry.slug === id);
  const title = active ? "Убрать из сравнения" : "Добавить к сравнению";
  return <button type="button" className={`tab ${mode === "card" ? styles.compareIcon : ui[mode]} ${active ? "tab-active" : ""}`}
    aria-label={`Сравнить ${name}`} aria-pressed={active} data-tip={title}
    onClick={() => state.toggle({ slug: id, name })}>
    <Scale size={19} aria-hidden />{mode === "detail" && (active ? "В сравнении" : "Сравнить")}
  </button>;
}

const subscribeHydration = () => () => {};

export function CompareProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [choices, setSelected] = useState<Choice[]>(restore);
  const selected = hydrated ? choices : [];
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = /^\/(tools|ai|tierlist)(\/|$)/.test(pathname);

  useEffect(() => {
    // Import old AI comparison links once. Back should not undo newer picks.
    const url = new URL(location.href);
    const ids = [...new Set(url.searchParams.get("compare")?.split(","))].filter(Boolean).slice(0, LIMIT);
    if (!ids.length || url.pathname !== "/ai") return;
    const controller = new AbortController();
    fetch("/api/comparison?ids=" + encodeURIComponent(ids.join(",")), { signal: controller.signal })
      .then((r) => r.ok ? r.json() : [])
      .then((rows: Choice[]) => {
        if (controller.signal.aborted || !rows.length || location.href !== url.href) return;
        const next = rows.map(({ slug, name }) => ({ slug, name }));
        persist(next);
        setSelected(next);
        url.searchParams.delete("compare");
        history.replaceState(null, "", url);
      }).catch(() => {});
    return () => controller.abort();
  }, []);

  function change(items: Choice[], notice: string) {
    persist(items);
    setSelected(items);
    setMessage(notice);
  }

  function toggle(item: Choice) {
    const rest = selected.filter((entry) => entry.slug !== item.slug);
    if (rest.length < selected.length) change(rest, `${item.name} убран из сравнения`);
    else if (selected.length >= LIMIT) setMessage("Можно сравнить до 10 сервисов. Уберите один из списка.");
    else change([...selected, item], `${item.name} добавлен к сравнению`);
  }

  return <Context.Provider value={{ selected, toggle }}>
    {children}
    {visible && <div role="status" className={styles.srOnly}>{message}</div>}
    {visible && selected.length > 0 && <>
      <div className={ui.space} aria-hidden />
      <aside className={styles.compareBar} aria-label="Выбранные для сравнения сервисы">
        <div className={styles.compareBarHeader}>
          <strong><Scale size={17} aria-hidden /> Сравнение · <Count value={selected.length} />/{LIMIT}</strong>
          <div className={styles.compareBarActions}>
            <button type="button" className={styles.textButton} onClick={() => change([], "Сравнение очищено")}>Очистить</button>
            <button type="button" className={styles.primary} disabled={selected.length < 2}
              onClick={() => { setOpen(true); dialog.current?.showModal(); }}>Открыть</button>
          </div>
        </div>
        <ul className={styles.compareNames} aria-label="Выбранные сервисы">
          {selected.map((item) => <li key={item.slug}>
            <button type="button" aria-label={`Убрать ${item.name} из сравнения`} onClick={() => toggle(item)}>
              {item.name} <X size={14} aria-hidden />
            </button>
          </li>)}
        </ul>
        {selected.length === 1 && <small>Добавьте ещё один сервис</small>}
        {message.startsWith("Можно сравнить") && <small>{message}</small>}
      </aside>
      <dialog ref={dialog} onClose={() => setOpen(false)} className={styles.compareDialog} aria-labelledby="comparison-heading">
        <div className={`${styles.dialogHead} ${ui.head}`}>
          <h2 id="comparison-heading">Сравнение сервисов</h2>
          <button type="button" aria-label="Закрыть сравнение" onClick={() => dialog.current?.close()}><X size={22} aria-hidden /></button>
        </div>
        {open && <Comparison ids={selected.map((s) => s.slug).join(",")} close={() => dialog.current?.close()} />}
      </dialog>
    </>}
  </Context.Provider>;
}
