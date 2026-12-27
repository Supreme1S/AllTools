"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, X } from "lucide-react";
import { filterSearch } from "@/lib/search";
import { SearchField } from "@/components/search/SearchField";
import { CatalogServiceCard } from "@/components/catalog/CatalogServiceCard";
import { AI_COMPARISON_PATH } from "@/lib/ai/verified-plans";
import { AI_CATEGORIES, AI_RESOURCE_LINKS, classifyAiTool, type AiCategoryId } from "@/lib/ai/config";
import { AI_PROFILES, AI_TASKS, type AiProfile, type AiTask } from "@/lib/ai/selector";
import type { Service } from "@/types";
import { ProfileDetails } from "./ProfileDetails";
import styles from "./ai-directory.module.css";

const ACCESS_FILTERS = [
  { id: "all", label: "Любой доступ" },
  { id: "checked", label: "Проверенные условия" },
  { id: "free", label: "Есть бесплатный доступ" },
] as const;
const CHUNK = 24;
type Entry = { slug: string; name: string; domain: string; profile?: AiProfile; service?: Service };

function entryCategory({ service, profile }: Entry) {
  return profile?.category ?? (service ? classifyAiTool(service) : undefined);
}

export function AiPageClient({ tools }: { tools: Service[] }) {
  const [task, setTask] = useState<AiTask | "all">("all");
  const [category, setCategory] = useState<AiCategoryId>("all");
  const [access, setAccess] = useState<"all" | "checked" | "free">("all");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(CHUNK);
  const [selected, setSelected] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const compareRef = useRef<HTMLDialogElement>(null);

  const entries = useMemo<Entry[]>(() => {
    const bySlug = new Map(tools.map((service) => [service.slug, service]));
    const curated = AI_PROFILES.map((profile) => ({ slug: profile.slug, name: profile.name, domain: profile.domain, profile, service: bySlug.get(profile.slug) }));
    const curatedSlugs = new Set(curated.map((entry) => entry.slug));
    return [...curated, ...tools.filter((service) => !curatedSlugs.has(service.slug)).map((service) => ({
      slug: service.slug, name: service.name, domain: service.domain, service,
    }))];
  }, [tools]);

  const selection = selected.map((slug) => entries.find((entry) => entry.slug === slug)).filter((entry): entry is Entry => Boolean(entry?.profile));

  const matches = useMemo(() => {
    const chosen = AI_TASKS.find((option) => option.id === task);
    return filterSearch(entries.filter((entry) => {
      const { profile } = entry;
      const bucket = entryCategory(entry);
      if (chosen && (profile ? !profile.tasks.includes(chosen.id) : !bucket || !(chosen.categories as readonly AiCategoryId[]).includes(bucket))) return false;
      if (category !== "all" && bucket !== category) return false;
      if (access === "checked" && !profile) return false;
      if (access === "free" && !profile?.free) return false;
      return true;
    }), search, ({ name }) => name, (entry) => {
      const { slug, domain, profile, service } = entry;
      return [
        slug, domain, profile?.summary, profile?.models, profile?.plan, service?.short_description, service?.long_description,
        AI_CATEGORIES.find((c) => c.id === entryCategory(entry))?.label,
      ];
    });
  }, [entries, search, task, category, access]);

  function selectTask(next: AiTask | "all") {
    setTask(next);
    setCategory("all");
    setVisible(CHUNK);
  }

  function toggle(entry: Entry) {
    if (selected.includes(entry.slug)) {
      setSelected((previous) => previous.filter((slug) => slug !== entry.slug));
      setAnnouncement(`${entry.name} убран из сравнения`);
    } else if (selected.length >= 3) {
      setAnnouncement("Можно сравнить не больше трёх сервисов. Сначала уберите один.");
    } else {
      setSelected((previous) => [...previous, entry.slug]);
      setAnnouncement(`${entry.name} добавлен к сравнению`);
    }
  }

  return (
    <div className={`page-wrap ai-page ${styles.directory}`}>
      <header className="catalog-hero">
        <h1 className="page-title">ИИ под вашу задачу</h1>
        <p className="catalog-lead">Выберите задачу или сравните до трёх сервисов по тарифам, API и ограничениям.</p>
      </header>

      <section className="ai-catalog-section" aria-label="Каталог ИИ">
        <div className="catalog-toolbar">
          <div className={styles.filterRows}>
            <div className="tab-bar tab-bar-scroll ai-tabs" role="group" aria-label="Задачи">
              <button type="button" className={`tab ${task === "all" ? "tab-active" : ""}`} aria-pressed={task === "all"} onClick={() => selectTask("all")}>Все задачи</button>
              {AI_TASKS.map(({ id, label, hint }) => (
                <button type="button" className={`tab ${task === id ? "tab-active" : ""}`} key={id}
                  title={hint} aria-pressed={task === id} onClick={() => selectTask(task === id ? "all" : id)}>{label}</button>
              ))}
            </div>
            <div className="tab-bar tab-bar-scroll ai-tabs" role="group" aria-label="Категории сервисов">
              {AI_CATEGORIES.map(({ id, label, hint }) => (
                <button type="button" key={id} title={hint} className={`tab ${id === category ? "tab-active" : ""}`}
                  aria-pressed={id === category} onClick={() => { setCategory(id); setTask("all"); setVisible(CHUNK); }}>{id === "all" ? "Все категории" : label}</button>
              ))}
            </div>
          </div>
          <div className="catalog-search-stage">
            <SearchField className="catalog-search" value={search} onChange={(value) => { setSearch(value); setVisible(CHUNK); }}
              ariaLabel="Поиск ИИ-сервисов" phrases={["ChatGPT", "Gemini", "Claude", "NotebookLM", "DeepSeek", "Runway"]} />
          </div>
        </div>
        <div className={styles.meta}>
          <div className={`tab-bar ${styles.accessTabs}`} role="group" aria-label="Доступ">
            {ACCESS_FILTERS.map(({ id, label }) => (
              <button type="button" className={`tab ${access === id ? "tab-active" : ""}`} key={id}
                aria-pressed={access === id} onClick={() => { setAccess(id); setVisible(CHUNK); }}>{label}</button>
            ))}
          </div>
          <p role="status">Найдено: {matches.length}</p>
          {(task !== "all" || category !== "all" || access !== "all" || search) &&
            <button type="button" className={styles.textButton} onClick={() => { selectTask("all"); setAccess("all"); setSearch(""); }}>Сбросить фильтры</button>}
        </div>
        <div className="catalog-card-grid">
          {matches.slice(0, visible).map((entry, index) => {
            const { slug, name, domain, profile, service } = entry;
            const picked = selected.includes(slug);
            const card = <CatalogServiceCard index={index} href={`/ai/${slug}`} service={{
              slug, name, domain, image: service?.image ?? null,
              short_description: profile?.summary ?? service?.short_description ?? "",
              category: AI_CATEGORIES.find((c) => c.id === entryCategory(entry))?.label ?? "ИИ",
              editorial_status: service?.editorial_status,
            }} />;
            if (!profile) return <div key={slug} className={styles.cardEntry}>{card}</div>;
            return <div key={slug} className={styles.cardEntry}>
              {card}
              <div className={styles.cardActions}>
                <button type="button" aria-label={`Сравнить ${name}`} aria-pressed={picked}
                  className={`tab ${picked ? "tab-active" : ""}`} onClick={() => toggle(entry)}>
                  {picked && <Check size={15} aria-hidden />}{picked ? "В сравнении" : "Сравнить"}
                </button>
              </div>
            </div>;
          })}
        </div>
        {!matches.length && <p className="catalog-empty">Ничего не найдено. Попробуйте поменять задачу или очистить поиск.</p>}
        {visible < matches.length && <div className="catalog-load-more"><button type="button" className="catalog-load-more-btn"
          onClick={() => setVisible((previous) => previous + CHUNK)}>Показать ещё {Math.min(CHUNK, matches.length - visible)}</button></div>}
      </section>

      <details className={styles.resources}>
        <summary>Официальная документация и гайд по тарифам</summary>
        <div className={styles.sources}>
          <Link href={AI_COMPARISON_PATH}>Сравнение ChatGPT Plus и Google AI Pro</Link>
          {AI_RESOURCE_LINKS.map((resource) => <a key={resource.url} href={resource.label === "Cursor Docs" ? "https://docs.grok.com/build" : resource.url} target="_blank" rel="noopener noreferrer">{resource.label === "Cursor Docs" ? "Grok Build Docs" : resource.label} <ArrowUpRight size={13} aria-hidden /></a>)}
        </div>
      </details>

      <div role="status" className={styles.srOnly}>{announcement}</div>
      {selected.length > 0 && <aside className={styles.compareBar} aria-label="Выбранные для сравнения сервисы">
        <span><strong>Сравнение · {selected.length}/3</strong><small>{announcement.startsWith("Можно сравнить") ? announcement : selected.length < 2 ? "Добавьте ещё один сервис" : selection.map(({ name }) => name).join(" · ")}</small></span>
        <button type="button" className={styles.textButton} onClick={() => { setSelected([]); setAnnouncement("Сравнение очищено"); }}>Очистить</button>
        <button type="button" className={styles.primary} disabled={selected.length < 2} onClick={() => compareRef.current?.showModal()}>Открыть</button>
      </aside>}
      <dialog className={styles.compareDialog} ref={compareRef} aria-labelledby="ai-compare-dialog-heading">
        <div className={styles.dialogHead}>
          <div><h2 id="ai-compare-dialog-heading">Сравнение ИИ-сервисов</h2><p>Цены указаны для США, если не сказано иначе. Лимиты и доступность могут отличаться.</p></div>
          <button type="button" aria-label="Закрыть сравнение" onClick={() => compareRef.current?.close()}><X size={22} aria-hidden /></button>
        </div>
        <div className={styles.compareGrid}>
          {selection.map(({ slug, profile }) => profile && (
            <article key={slug} className={styles.compareCard}><h3>{profile.name}</h3><ProfileDetails profile={profile} /></article>
          ))}
        </div>
      </dialog>
    </div>
  );
}
