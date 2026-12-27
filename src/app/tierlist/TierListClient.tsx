"use client";

import { SearchField } from "@/components/search/SearchField";
import { filterSearch } from "@/lib/search";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import { getTopPlatformMeta, getCategoryLabel } from "@/lib/catalog/top-platforms";
import { TIER_COLORS } from "@/lib/constants";
import { cn, russianPlural } from "@/lib/utils";
import type { TierEntry } from "@/types";

type CategoryFilter = {
  key: string;
  label: string;
};

export function TierListClient({
  tiers,
  categories,
  labels,
}: {
  tiers: TierEntry[];
  categories: CategoryFilter[];
  labels: Record<string, string>;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openTiers, setOpenTiers] = useState<Set<string>>(
    () => new Set<string>(),
  );

  const [search, setSearch] = useState("");
  const displayedTiers = tiers.map((entry) => ({
    ...entry,
    services: filterSearch(
      entry.services.filter((service) => !activeCategory || getTopPlatformMeta(service.domain)?.category === activeCategory),
      search,
      (service) => service.name,
      (service) => [
        service.slug, service.domain, service.category, service.short_description,
        getTopPlatformMeta(service.domain)?.tier_rationale,
      ],
    ),
  })).filter((entry) => entry.services.length);
  const matchCount = displayedTiers.reduce((count, entry) => count + entry.services.length, 0);

  const updateSearch = (value: string) => {
    setSearch(value);
    if (value.trim()) setOpenTiers(new Set(tiers.map((entry) => entry.tier)));
  };

  const toggleTier = (tier: string) => {
    setOpenTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) next.delete(tier);
      else next.add(tier);
      return next;
    });
  };

  const selectCategory = (category: string | null) => {
    const nextCategory = category === activeCategory ? null : category;
    setActiveCategory(nextCategory);
    setOpenTiers(new Set(search.trim() ? tiers.map((entry) => entry.tier) : nextCategory ? tiers.filter((entry) => entry.services.some(
      (service) => getTopPlatformMeta(service.domain)?.category === nextCategory,
    )).map((entry) => entry.tier) : []));
  };

  const totalServices = tiers.reduce((s, t) => s + t.services.length, 0);

  return (
    <div className="page-wrap">
      <h1 className="page-title">Тир-лист</h1>
      <p className="page-subtitle">
        Редакционный рейтинг от S до D: биржи, DeFi, кошельки,
        инфраструктура и ИИ. Закрытые, сворачивающие работу и неподтверждённые
        сервисы в рейтинг не входят. Уровень не гарантирует безопасность.
      </p>

      <div className="section-search">
        <SearchField value={search} onChange={updateSearch}
          ariaLabel="Поиск в тир-листе" phrases={["Bybit", "кошелёк", "ончейн-аналитика"]} />
      </div>
      {/* Category filter tabs */}
      <div className="tab-bar tierlist-tab-bar" role="group" aria-label="Категории рейтинга">
        <button
          type="button"
          aria-pressed={!activeCategory}
          className={cn("tab", !activeCategory && "tab-active")}
          onClick={() => selectCategory(null)}
        >
          Все ({totalServices})
        </button>
        {categories.map((cat) => {
          const count = tiers.reduce(
            (s, t) =>
              s +
              t.services.filter((svc) => getTopPlatformMeta(svc.domain)?.category === cat.key)
                .length,
            0,
          );
          if (count === 0) return null;
          return (
            <button
              type="button"
              key={cat.key}
              aria-pressed={activeCategory === cat.key}
              className={cn("tab", activeCategory === cat.key && "tab-active")}
              onClick={() => selectCategory(cat.key)}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {search.trim() && <p className="section-search-summary" role="status">Найдено в тир-листе: {matchCount}</p>}
      {matchCount === 0 && <p className="catalog-empty">Ничего не найдено в тир-листе. Попробуйте другой запрос или выберите «Все».</p>}
      {displayedTiers.map((entry) => {
        const { services } = entry;
        const colors = TIER_COLORS[entry.tier];
        const isOpen = openTiers.has(entry.tier);
        const panelId = `tier-services-${entry.tier}`;

        return (
          <div
            key={entry.tier}
            className={cn("tier-card", isOpen && "tier-open")}
            style={{
              "--tier-from": colors.gradFrom,
              "--tier-to": colors.gradTo,
              "--tier-glow": colors.glow,
            } as React.CSSProperties}
          >
            <button
              type="button"
              className="tier-header w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleTier(entry.tier)}
            >
              <span
                className={cn(
                  "tier-letter",
                  colors.letter,
                )}
              >
                {entry.tier}
              </span>
              <span className="tier-info">
                <span className="tier-name block">
                  {labels[entry.tier] || entry.tier}
                </span>
                <span className="tier-count block">
                  {services.length} {russianPlural(services.length, ["сервис", "сервиса", "сервисов"])}
                </span>
              </span>
              <ChevronDown size={18} className="tier-chevron" aria-hidden />
            </button>
            <div
              id={panelId}
              className={cn("tier-body", isOpen && "tier-body-open")}
              inert={!isOpen}
            >
              <div className="tier-body-clip">
              <div className="catalog-card-grid tierlist-grid">
                {services.map((s, i) => {
                  const meta = getTopPlatformMeta(s.domain);
                  return (
                    <Link
                      key={s.id}
                      href={`/tools/${s.slug}`}
                      className={cn(
                        "catalog-card-shell catalog-card-enter",
                        `stagger-${Math.min(i + 1, 12)}`,
                      )}
                    >
                      <article className="catalog-card tier-catalog-card">
                          <div className="catalog-card-head">
                            <ProtocolIcon
                              name={s.name}
                              image={s.image}
                              domain={s.domain}
                              size={52}
                              className="catalog-card-icon"
                            />
                            <div className="catalog-card-head-text">
                              <h2 className="catalog-card-name">{s.name}</h2>
                              {meta?.category && (
                                <p className="catalog-card-domain">
                                  {getCategoryLabel(meta.category)}
                                </p>
                              )}
                            </div>
                            <ArrowUpRight
                              size={18}
                              className="catalog-card-corner"
                              aria-hidden
                            />
                          </div>

                          <p className="catalog-card-desc">
                            {meta?.tier_rationale || s.short_description}
                          </p>

                          <div className="catalog-card-foot">
                            <span className="catalog-card-category">
                              {entry.tier}-тир
                            </span>
                            <span className="catalog-card-link">Подробнее</span>
                          </div>
                        </article>
                    </Link>
                  );
                })}
              </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
