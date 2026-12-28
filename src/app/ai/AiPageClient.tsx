"use client";

import { FavoriteFilter, FavoritesHint, useFavorites } from "@/components/catalog/Favorites";
import favoriteStyles from "@/components/catalog/Favorites.module.css";
import { useMemo, useRef, useState } from "react";
import { useDirectoryView, updateView } from "@/hooks/useDirectoryView";
import Link from "next/link";
import { ArrowUpRight, Scale, X } from "lucide-react";
import { filterSearch } from "@/lib/search";
import { SearchField } from "@/components/search/SearchField";
import { CatalogServiceCard } from "@/components/catalog/CatalogServiceCard";
import { AI_COMPARISON_PATH } from "@/lib/ai/verified-plans";
import { AI_CATEGORIES, AI_RESOURCE_LINKS, classifyAiTool, type AiCategoryId } from "@/lib/ai/config";
import { AI_PROFILES, type AiProfile, type AiTask } from "@/lib/ai/selector";
import type { Service } from "@/types";
import { ProfileDetails } from "./ProfileDetails";
import styles from "./ai-directory.module.css";

const PURPOSES = [
  { id: "all", label: "Все" },
  { id: "text", label: "Тексты", task: "text", category: "text" },
  { id: "code", label: "Код", task: "code", category: "code" },
  { id: "research", label: "Поиск и документы", task: "research", category: "chat" },
  { id: "image", label: "Изображения", task: "image", category: "image" },
  { id: "video", label: "Видео", task: "video", category: "video" },
  { id: "audio", label: "Аудио и музыка", category: "audio" },
  { id: "productivity", label: "Продуктивность", category: "productivity" },
] as const satisfies readonly { id: string; label: string; task?: AiTask; category?: AiCategoryId }[];
type Purpose = typeof PURPOSES[number]["id"];
const CHUNK = 24;
type Entry = { slug: string; name: string; domain: string; profile?: AiProfile; service?: Service };

function entryCategory({ service, profile }: Entry) {
  return profile?.category ?? (service ? classifyAiTool(service) : undefined);
}

export function AiPageClient({ tools }: { tools: Service[] }) {
  const params = useDirectoryView();
  const purpose = PURPOSES.find((item) => item.id === params.get("task"))?.id ?? "all";
  const freeOnly = params.get("free") === "1";
  const search = params.get("q") ?? "";
  const count = Number(params.get("show"));
  const visible = Number.isSafeInteger(count) ? Math.max(CHUNK, Math.min(count, tools.length + AI_PROFILES.length)) : CHUNK;
  const selected = [...new Set(params.get("compare")?.split(","))]
    .filter((slug) => AI_PROFILES.some((profile) => profile.slug === slug)).slice(0, 3);
  const setSelected = (slugs: string[]) => updateView({ compare: slugs.join(",") });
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

  const favorites = useFavorites();
  const savedOnly = params.get("saved") === "1";
  const savedCount = entries.filter((entry) => favorites.has(entry.slug)).length;
  const matches = useMemo(() => {
    const chosen = PURPOSES.find((item) => item.id === purpose);
    return filterSearch(entries.filter((entry) => {
      if (savedOnly && !favorites.has(entry.slug)) return false;
      const match = chosen && "category" in chosen && (
        entryCategory(entry) === chosen.category || ("task" in chosen && entry.profile?.tasks.includes(chosen.task))
      );
      return (purpose === "all" || match) && (!freeOnly || entry.profile?.free);
    }), search, ({ name }) => name, (entry) => {
      const { slug, domain, profile, service } = entry;
      return [
        slug, domain, profile?.summary, profile?.models, profile?.plan, service?.short_description, service?.long_description,
        AI_CATEGORIES.find((c) => c.id === entryCategory(entry))?.label,
      ];
    });
  }, [entries, search, purpose, freeOnly, savedOnly, favorites]);

  function selectPurpose(next: Purpose) {
    updateView({ task: next === "all" ? null : next, show: null });
  }

  function toggle(entry: Entry) {
    if (selected.includes(entry.slug)) {
      setSelected(selected.filter((slug) => slug !== entry.slug));
      setAnnouncement(`${entry.name} убран из сравнения`);
    } else if (selected.length >= 3) {
      setAnnouncement("Можно сравнить не больше трёх сервисов. Сначала уберите один.");
    } else {
      setSelected([...selected, entry.slug]);
      setAnnouncement(`${entry.name} добавлен к сравнению`);
    }
  }

  return (
    <div className={`page-wrap ai-page ${styles.directory}`}>
      <header className="catalog-hero">
        <div className={favoriteStyles.title}>
          <h1 className="page-title">ИИ под вашу задачу</h1>
          <FavoriteFilter count={savedCount} active={savedOnly} />
        </div>
        <p className="catalog-lead">Выберите задачу или нажмите на весы на карточках, чтобы сравнить до трёх сервисов.</p>
      </header>

      <section className="ai-catalog-section" aria-label="Каталог ИИ">
        <div className="catalog-toolbar">
          <div className="catalog-tabs-stage">
            <div className="tab-bar tab-bar-scroll ai-tabs" role="group" aria-label="Задачи">
              {PURPOSES.map(({ id, label }) => (
                <button type="button" className={`tab ${purpose === id ? "tab-active" : ""}`} key={id}
                  aria-pressed={purpose === id} onClick={() => selectPurpose(id)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="catalog-search-stage">
            <SearchField className="catalog-search" value={search} onChange={(value) => { updateView({ q: value, show: null }); }}
              ariaLabel="Поиск ИИ-сервисов" placeholder="Поиск ИИ-сервисов" />
          </div>
        </div>
        <div className={styles.meta}>
          <button type="button" className={`tab ${freeOnly ? "tab-active" : ""}`} aria-pressed={freeOnly}
            title="Фильтр доступен для сервисов с заполненной карточкой сравнения"
            onClick={() => { updateView({ free: freeOnly ? null : "1", show: null }); }}>Есть бесплатный доступ</button>
          <p role="status">Найдено: {matches.length}</p>
          {(purpose !== "all" || freeOnly || search) &&
            <button type="button" className={styles.textButton} onClick={() => { updateView({ task: null, free: null, q: null, show: null }); }}>Сбросить фильтры</button>}
        </div>
        {savedOnly && <FavoritesHint section count={savedCount} />}
        {freeOnly && <p className="catalog-lead">Только сервисы с описанным бесплатным тарифом. Условия API смотрите отдельно.</p>}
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
              <button type="button" className={`tab ${styles.compareIcon} ${picked ? "tab-active" : ""}`}
                aria-label={`Сравнить ${name}`} aria-pressed={picked}
                title={picked ? "Убрать из сравнения" : "Добавить к сравнению"}
                onClick={() => toggle(entry)}>
                <Scale size={19} aria-hidden />
              </button>
            </div>;
          })}
        </div>
        {!matches.length && (!savedOnly || savedCount > 0) && <p className="catalog-empty">Ничего не найдено. Попробуйте поменять задачу или очистить поиск.</p>}
        {visible < matches.length && <div className="catalog-load-more"><button type="button" className="catalog-load-more-btn"
          onClick={() => updateView({ show: String(visible + CHUNK) })}>Показать ещё {Math.min(CHUNK, matches.length - visible)}</button></div>}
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
        <div className={styles.compareBarHeader}>
          <strong><Scale size={17} aria-hidden /> Сравнение · {selected.length}/3</strong>
          <div className={styles.compareBarActions}>
            <button type="button" className={styles.textButton} onClick={() => { setSelected([]); setAnnouncement("Сравнение очищено"); }}>Очистить</button>
            <button type="button" className={styles.primary} disabled={selected.length < 2} onClick={() => compareRef.current?.showModal()}>Открыть</button>
          </div>
        </div>
        <ul className={styles.compareNames} aria-label="Выбранные сервисы">
          {selection.map((entry) => (
            <li key={entry.slug}>
              <button type="button" aria-label={`Убрать ${entry.name} из сравнения`}
                onClick={() => toggle(entry)}>{entry.name} <X size={14} aria-hidden /></button>
            </li>
          ))}
        </ul>
        {selected.length === 1 && <small>Добавьте ещё один сервис</small>}
        {announcement.startsWith("Можно сравнить") && <small>{announcement}</small>}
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
