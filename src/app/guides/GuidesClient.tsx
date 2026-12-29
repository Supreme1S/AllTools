"use client";

import { Learning, Save } from "./Learning";
import styles from "./learning.module.css";
import { SearchField } from "@/components/search/SearchField";
import { filterSearch } from "@/lib/search";
import { useDirectoryView, updateView } from "@/hooks/useDirectoryView";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, GraduationCap, TrendingUp, Zap } from "lucide-react";
import { cn, russianPlural } from "@/lib/utils";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import {
  type TrainingResource,
  type LevelId,
  type CategoryId,
  LEVEL_LABELS,
  LEVEL_SYMBOLS,
  LEVEL_DESCRIPTIONS,
  LEVEL_COLORS,
  CATEGORY_LABELS,
  SOURCE_TYPE_LABELS,
  LANG_LABELS,
} from "@/lib/training-resources";
import type { Guide } from "@/types";

const LEVEL_ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  "graduation-cap": GraduationCap,
  "trending-up": TrendingUp,
  "zap": Zap,
};

const LEVEL_ORDER: LevelId[] = ["beginner", "intermediate", "advanced"];

const ALL_CATEGORIES: { key: CategoryId; label: string }[] = [
  { key: "crypto", label: "Крипта" },
  { key: "defi", label: "DeFi" },
  { key: "ai", label: "ИИ" },
  { key: "analytics", label: "Аналитика" },
  { key: "security", label: "Безопасность" },
  { key: "trading", label: "Тактики" },
];

const GUIDE_TOPICS: Record<string, CategoryId[]> = {
  "chatgpt-plus-vs-google-ai-pro": ["ai"],
  "koshelki-bezopasnost": ["crypto", "security"],
  "cex-vs-dex": ["crypto", "trading", "defi"],
  "kripto-mosty-gid": ["defi", "security"],
  "taktiki-defi-2026": ["defi", "trading"],
  "kak-otsenit-token": ["analytics", "trading", "crypto"],
  "ai-instrumenty-gid": ["ai"],
};

export function GuidesClient({
  resources,
  guides,
}: {
  resources: TrainingResource[];
  guides: Guide[];
}) {
  const params = useDirectoryView();
  const activeCategory = ALL_CATEGORIES.find((item) => item.key === params.get("category"))?.key ?? null;
  const search = params.get("q") ?? "";
  const expanded = params.get("levels")?.split(",") ?? [];
  const openLevels = new Set<LevelId>(LEVEL_ORDER.filter((id) => expanded.includes(id)));
  const setOpenLevels = (next: Set<LevelId>) => updateView({ levels: Array.from(next).join(",") });
  const publishedGuides = guides.filter((guide) => guide.published);
  const levelMatches = filterSearch(
    resources.filter((resource) => !activeCategory || resource.category === activeCategory),
    search,
    (resource) => resource.title,
    (resource) => [resource.domain, resource.description, CATEGORY_LABELS[resource.category], LEVEL_LABELS[resource.level]],
  );
  const guideMatches = filterSearch(
    publishedGuides.filter((guide) => !activeCategory || GUIDE_TOPICS[guide.slug]?.includes(activeCategory)),
    search,
    (guide) => guide.title,
    (guide) => [guide.excerpt, guide.content_md, ...(GUIDE_TOPICS[guide.slug] ?? []).map((key) => CATEGORY_LABELS[key])],
  );
  const matchCount = levelMatches.length + guideMatches.length;
  const updateSearch = (value: string) => {
    updateView({ q: value });
    if (value.trim()) setOpenLevels(new Set(LEVEL_ORDER));
  };

  const toggleLevel = (level: LevelId) => {
    const next = new Set(openLevels);
    if (next.has(level)) next.delete(level);
    else next.add(level);
    setOpenLevels(next);
  };

  const chooseCategory = (category: CategoryId | null) => {
    updateView({ category: category });
    if (search.trim()) setOpenLevels(new Set(LEVEL_ORDER));
    else if (category) {
      setOpenLevels(new Set(resources.filter((r) => r.category === category).map((r) => r.level)));
    }
  };

  const getCategoryCount = (key: CategoryId) =>
    resources.filter((r) => r.category === key).length
    + publishedGuides.filter((guide) => GUIDE_TOPICS[guide.slug]?.includes(key)).length;

  const visibleCategories = ALL_CATEGORIES.filter(
    (cat) => getCategoryCount(cat.key) > 0,
  );

  const totalResources = resources.length + publishedGuides.length;

  return (
    <div className="page-wrap">
      <h1 className="page-title">Обучение</h1>
      <p className="page-subtitle">
        Три уровня обучения: от первого кошелька до
        стратегий DeFi и разработки с ИИ.
      </p>

      <Learning guides={publishedGuides} resources={resources} />
      {!(["path","saved"].includes(params.get("view")??"")) && <>
      <div className="section-search">
        <SearchField value={search} onChange={updateSearch}
          ariaLabel="Поиск в гайдах" phrases={["холодный кошелёк", "фандинг", "ChatGPT"]} />
      </div>
      {/* Category filter tabs — 1:1 as TierListClient */}
      <div className="tab-bar tierlist-tab-bar">
        <button
          className={cn("tab", !activeCategory && "tab-active")}
          type="button"
          aria-pressed={!activeCategory}
          onClick={() => chooseCategory(null)}
        >
          Все ({totalResources})
        </button>
        {visibleCategories.map((cat) => (
          <button
            key={cat.key}
            className={cn("tab", activeCategory === cat.key && "tab-active")}
            type="button"
            aria-pressed={activeCategory === cat.key}
            onClick={() => chooseCategory(activeCategory === cat.key ? null : cat.key)}
          >
            {cat.label} ({getCategoryCount(cat.key)})
          </button>
        ))}
      </div>

      {search.trim() && <p className="section-search-summary" role="status">Найдено в гайдах: {matchCount}</p>}
      {matchCount === 0 && <p className="catalog-empty">Здесь ничего не найдено. Попробуйте другой запрос или выберите «Все».</p>}
      {/* Tier-cards — 1:1 as TierListClient */}
      {LEVEL_ORDER.map((level) => {
        const levelResources = levelMatches.filter((r) => r.level === level);
        if (levelResources.length === 0) return null;

        const colors = LEVEL_COLORS[level];
        const isOpen = openLevels.has(level);
        const Icon = LEVEL_ICONS[LEVEL_SYMBOLS[level]];

        return (
          <div
            key={level}
            className={cn("tier-card", isOpen && "tier-open")}
            style={
              {
                "--tier-from": colors.gradFrom,
                "--tier-to": colors.gradTo,
                "--tier-glow": colors.glow,
              } as React.CSSProperties
            }
          >
            <button type="button" className="tier-header" style={{ width: "100%", textAlign: "start" }}
              aria-expanded={isOpen} aria-controls={`guide-level-${level}`} onClick={() => toggleLevel(level)}>
              <span className="tier-letter">
                <Icon size={64} strokeWidth={1} aria-hidden />
              </span>
              <span className="tier-info">
                <span className="tier-name" style={{ display: "block" }}>
                  {LEVEL_LABELS[level]} — {LEVEL_DESCRIPTIONS[level]}
                </span>
                <span className="tier-count">
                  {levelResources.length} {russianPlural(levelResources.length, ["ресурс", "ресурса", "ресурсов"])}
                </span>
              </span>
              <ChevronDown size={18} className="tier-chevron" aria-hidden />
            </button>
            <div id={`guide-level-${level}`} className={cn("tier-body", isOpen && "tier-body-open")} inert={!isOpen}>
              <div className="tier-body-clip">
              <div className="catalog-card-grid tierlist-grid">
                {levelResources.map((r) => (
                    <div className={styles.entry} key={r.id}><a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="catalog-card-shell"
                    >
                      <article className="catalog-card tier-catalog-card">
                        <div className="catalog-card-head">
                          <ProtocolIcon
                            name={r.title}
                            domain={r.domain}
                            size={52}
                            className="catalog-card-icon"
                          />
                          <div className="catalog-card-head-text">
                            <div className="catalog-card-name-row">
                              <h2 className="catalog-card-name">{r.title}</h2>
                              {r.recommended && (
                                <span className="catalog-card-badge">
                                  Начни с этого
                                </span>
                              )}
                            </div>
                            <p className="catalog-card-domain">
                              {SOURCE_TYPE_LABELS[r.sourceType]}
                              {" · "}
                              {LANG_LABELS[r.lang]}
                              {r.free ? " · Бесплатно" : ""}
                            </p>
                          </div>
                          <ArrowUpRight
                            size={18}
                            className="catalog-card-corner"
                            aria-hidden
                          />
                        </div>

                        <p className="catalog-card-desc">{r.description}</p>

                        <div className="catalog-card-foot">
                          <span className="catalog-card-category">
                            {CATEGORY_LABELS[r.category]}
                          </span>
                          <span className="catalog-card-link">Перейти</span>
                        </div>
                      </article>
                    </a><Save id={r.id} title={r.title}/></div>
                  ))}
              </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Our Guides section */}
      {guideMatches.length > 0 && <>
      <div className="section-head" style={{ marginTop: 32 }}>
        <span className="section-head-title">Наши гайды</span>
        <div className="section-head-line" />
      </div>
      <div className="catalog-card-grid">
        {guideMatches.map((guide) => (
            <div key={guide.id} className={styles.entry}><Link
              href={`/guides/${guide.slug}`}
              className="catalog-card-shell"
            >
              <article className="catalog-card">
                <h2 className={cn("catalog-card-name", guide.title === "FAQ — как пользоваться AllTools" && "catalog-card-name-faq")}>{guide.title}</h2>
                <p className="catalog-card-desc">{guide.excerpt}</p>
              </article>
            </Link><Save id={guide.slug} title={guide.title}/></div>
          ))}
      </div>
      </>}
      </>}
    </div>
  );
}
