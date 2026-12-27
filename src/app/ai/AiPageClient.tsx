"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Code2, Film, Image, Search, Type, X } from "lucide-react";
import { filterSearch } from "@/lib/search";
import { SearchField } from "@/components/search/SearchField";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import { getServiceLink, SERVICE_STATUS } from "@/lib/catalog/service-link";
import { resolveOutboundUrl } from "@/lib/catalog/referral-lookup";
import { AI_COMPARISON_PATH } from "@/lib/ai/verified-plans";
import { AI_CATEGORIES, AI_RESOURCE_LINKS, classifyAiTool, type AiCategoryId } from "@/lib/ai/config";
import { AI_PROFILES, AI_SELECTOR_CHECKED, AI_TASKS, type AiProfile, type AiTask } from "@/lib/ai/selector";
import type { Service } from "@/types";
import { ProfileDetails } from "./ProfileDetails";
import styles from "./ai-directory.module.css";

const taskIcons = { text: Type, code: Code2, research: Search, image: Image, video: Film };
const CHUNK = 24;
type Entry = { slug: string; name: string; domain: string; profile?: AiProfile; service?: Service };

function entryCategory({ service, profile }: Entry) {
  return profile?.category ?? (service ? classifyAiTool(service) : undefined);
}

function officialLink({ service, profile }: Entry) {
  if (service?.editorial_status) return getServiceLink(service);
  if (service?.referral_url && service.outbound_url) return { href: service.outbound_url, rel: "sponsored noopener noreferrer", label: "Партнёрская ссылка" };
  if (!profile) return null;
  const href = resolveOutboundUrl(profile.domain, profile.url);
  return { href, rel: href === profile.url ? "noopener noreferrer" : "sponsored noopener noreferrer", label: href === profile.url ? "Открыть сервис" : "Партнёрская ссылка" };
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
      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>КАТАЛОГ НЕЙРОСЕТЕЙ</p>
          <h1 className="page-title">ИИ под вашу задачу</h1>
          <p className={styles.lead}>Выберите, что хотите сделать, и сравните до трёх сервисов по тарифам, API и ограничениям.</p>
        </div>
        <Link className={styles.guideLink} href={AI_COMPARISON_PATH}><BookOpen size={17} aria-hidden /> ChatGPT Plus или Google AI Pro? <ArrowRight size={16} aria-hidden /></Link>
      </header>

      <section className={styles.tasks} aria-label="Быстрый выбор по задаче">
        {AI_TASKS.map(({ id, label, hint }) => {
          const Icon = taskIcons[id];
          return <button type="button" className={styles.task} key={id} aria-pressed={task === id} onClick={() => selectTask(task === id ? "all" : id)}>
            <Icon size={21} aria-hidden /><strong>{label}</strong><span>{hint}</span>
          </button>;
        })}
      </section>

      <section className={`ai-catalog-section ${styles.catalog}`} aria-labelledby="ai-directory-heading">
        <h2 id="ai-directory-heading">Каталог</h2>
        <div className={styles.filters}>
          <div className={styles.search}>
            <SearchField className="catalog-search" value={search} onChange={(value) => { setSearch(value); setVisible(CHUNK); }} ariaLabel="Поиск ИИ-сервисов" phrases={["ChatGPT", "Gemini", "Claude", "NotebookLM", "DeepSeek", "Runway"]} />
          </div>
          <label>Категория
            <select aria-label="Категория" value={category} onChange={(event) => { setCategory(event.target.value as AiCategoryId); setTask("all"); setVisible(CHUNK); }}>
              {AI_CATEGORIES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label>Доступ
            <select aria-label="Доступ" value={access} onChange={(event) => { setAccess(event.target.value as typeof access); setVisible(CHUNK); }}>
              <option value="all">Любой</option>
              <option value="checked">С проверенными условиями</option>
              <option value="free">Есть бесплатный доступ</option>
            </select>
          </label>
        </div>
        <div className={styles.meta}>
          <p role="status">Найдено: {matches.length}{task !== "all" && ` · ${AI_TASKS.find(({id}) => id === task)?.label}`}</p>
          {(task !== "all" || category !== "all" || access !== "all" || search) && <button type="button" className={styles.textButton} onClick={() => { selectTask("all"); setAccess("all"); setSearch(""); }}>Сбросить фильтры</button>}
        </div>
        <div className={styles.grid}>
          {matches.slice(0, visible).map((entry) => {
            const { slug, name, domain, profile, service } = entry;
            const picked = selected.includes(slug);
            const outbound = officialLink(entry);
            const detail = `/ai/${slug}`;
            return (
              <article className={styles.card} key={slug}>
                <div className={styles.cardHead}>
                  <ProtocolIcon name={name} image={service?.image} domain={domain} size={38} />
                  <div><h3><Link href={detail}>{name}</Link></h3><span>{domain}</span></div>
                </div>
                <p>{profile?.summary ?? service?.short_description}</p>
                <div className={styles.tags}>
                  {profile ? <>
                    <span>{profile.free ? "Есть бесплатный доступ" : "Платный"}</span>
                    <time dateTime={AI_SELECTOR_CHECKED}>Проверено 27.12.2026</time>
                  </> : service?.editorial_status ? <span>{SERVICE_STATUS[service.editorial_status]}</span> : null}
                </div>
                <div className={styles.actions}>
                  {profile ?
                    <>
                      <button type="button" aria-label={`Сравнить ${name}`} aria-pressed={picked} className={styles.compareButton} onClick={() => toggle(entry)}>{picked && <Check size={15} aria-hidden />}{picked ? "Добавлен" : "Сравнить"}</button>
                      {outbound && <a href={outbound.href} target="_blank" rel={outbound.rel}>{outbound.label} <ArrowUpRight size={14} aria-hidden /></a>}
                    </> :
                    <Link href={detail}>Подробнее <ArrowRight size={15} aria-hidden /></Link>}
                </div>
              </article>
            );
          })}
        </div>
        {!matches.length && <p className={styles.empty}>Ничего не найдено. Попробуйте поменять задачу или очистить поиск.</p>}
        {visible < matches.length && <button type="button" className={styles.loadMore} onClick={() => setVisible((previous) => previous + CHUNK)}>Показать ещё {Math.min(CHUNK, matches.length - visible)}</button>}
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
