"use client";

import { CompareButton } from "@/components/catalog/CompareProvider";
import { FavoriteButton, FavoriteFilter, FavoritesHint, useFavorites } from "@/components/catalog/Favorites";
import favoriteStyles from "@/components/catalog/Favorites.module.css";
import { SearchField } from "@/components/search/SearchField";
import { filterSearch } from "@/lib/search";
import { useDirectoryView, updateView } from "@/hooks/useDirectoryView";
import Link from "next/link";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import { getCategoryLabel } from "@/lib/catalog/top-platforms";
import { TIERLIST_CATEGORY_CRITERIA, TIERLIST_LABELS, type TierlistTier } from "@/lib/catalog/tierlist-review";
import styles from "./tierlist.module.css";
import { TIER_COLORS } from "@/lib/constants";
import { cn, russianPlural } from "@/lib/utils";

type CategoryFilter = {
  key: string;
  label: string;
};

export function TierListClient({
  tiers,
  categories,
}: {
  tiers: TierlistTier[];
  categories: CategoryFilter[];
}) {
  const params = useDirectoryView();
  const activeCategory = categories.find((item) => item.key === params.get("category"))?.key ?? null;
  const search = params.get("q") ?? "";
  const expanded = params.get("tiers")?.split(",") ?? [];
  const openTiers = new Set<string>(tiers.map((entry) => entry.tier).filter((id) => expanded.includes(id)));
  const setOpenTiers = (next: Set<string>) => updateView({ tiers: Array.from(next).join(",") });
  const favorites = useFavorites();
  const savedOnly = params.get("saved") === "1";
  const savedCount = tiers.reduce((sum, group) => sum + group.services.filter((s) => favorites.has(s.slug)).length, 0);
  const displayedTiers = tiers.map((entry) => ({
    ...entry,
    services: filterSearch(
      entry.services.filter((service) => (!savedOnly || favorites.has(service.slug)) && (!activeCategory || service.category === activeCategory)),
      search,
      (service) => service.name,
      (service) => [
        service.slug, service.domain, getCategoryLabel(service.category), service.review.fact, service.review.check, service.review.scenario, service.rationale,
      ],
    ),
  })).filter((entry) => entry.services.length);
  const matchCount = displayedTiers.reduce((count, entry) => count + entry.services.length, 0);

  const updateSearch = (value: string) => {
    updateView({ q: value });
    if (value.trim()) setOpenTiers(new Set(tiers.map((entry) => entry.tier)));
  };

  const toggleTier = (tier: string) => {
    const next = new Set(openTiers);
    if (next.has(tier)) next.delete(tier);
    else next.add(tier);
    setOpenTiers(next);
  };

  const selectCategory = (category: string | null) => {
    const nextCategory = category === activeCategory ? null : category;
    updateView({ category: nextCategory });
    setOpenTiers(new Set(search.trim() ? tiers.map((entry) => entry.tier) : nextCategory ? tiers.filter((entry) => entry.services.some(
      (service) => service.category === nextCategory,
    )).map((entry) => entry.tier) : []));
  };

  const totalServices = tiers.reduce((s, t) => s + t.services.length, 0);

  return (
    <div className="page-wrap">
      <div className={favoriteStyles.title}>
        <h1 className="page-title">Тир-лист</h1>
        <FavoriteFilter count={savedCount} active={savedOnly} reset={{ tiers: savedOnly ? null : tiers.map((t) => t.tier).join(",") }} />
      </div>
      {savedOnly && <FavoritesHint count={savedCount} section />}
      <p className="page-subtitle">
        Тиры — оценка AllTools внутри одной задачи: S — точка отсчёта, A — сильная альтернатива,
        B–D — всё более узкие варианты. Это не рейтинг безопасности. Внутри тира карточки идут по алфавиту.
      </p>
      <details className={styles.method}>
        <summary>Как читать тир-лист</summary>
        <div>
          <p>{activeCategory ? TIERLIST_CATEGORY_CRITERIA[activeCategory] : "Выберите категорию, чтобы увидеть, на что смотреть при сравнении. Низкий тир не означает, что сервис ненадёжен; высокий не гарантирует безопасность."}</p>
        </div>
      </details>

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
              t.services.filter((svc) => svc.category === cat.key)
                .length,
            0,
          );
          if (count === 0 && activeCategory !== cat.key) return null;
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

      {(search.trim() || activeCategory) && <p className="section-search-summary" role="status">Найдено в тир-листе: {matchCount}</p>}
      {matchCount === 0 && (!savedOnly || savedCount > 0) && <p className="catalog-empty">Ничего не найдено. Попробуйте другой запрос или выберите «Все».</p>}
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
                  {TIERLIST_LABELS[entry.tier].title}
                </span>
                <span className="tier-count block">
                  {services.length} {russianPlural(services.length, ["сервис", "сервиса", "сервисов"])} · {TIERLIST_LABELS[entry.tier].detail}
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
                {services.map((service) => (
                  <article key={service.id} className={cn("catalog-card tier-catalog-card", styles.card)}>
                    <div className="catalog-card-head">
                      <ProtocolIcon name={service.name} image={service.image} domain={service.domain} size={48} className="catalog-card-icon" />
                      <div className="catalog-card-head-text">
                        <h2 className="catalog-card-name">
                          <Link href={`/tools/${service.slug}`} className={styles.cardLink}>{service.name}</Link>
                        </h2>
                        <p className="catalog-card-domain">{service.review.scenario || getCategoryLabel(service.category)}</p>
                      </div>
                    </div>
                    <div className={styles.review}>
                      <p>{service.review.fact}</p>
                      {service.rationale && (
                        <p><strong>Почему {entry.tier}:</strong> {service.rationale}</p>
                      )}
                      {service.review.check && (
                        <p><strong>Перед выбором:</strong> {service.review.check}</p>
                      )}
                    </div>
                    <div className={styles.cardFoot}>
                      <FavoriteButton mode="tier" slug={service.slug} name={service.name} />
                      <CompareButton mode="tier" slug={service.slug} name={service.name} />
                      {service.review.source && (
                        <a href={service.review.source} target="_blank" rel="noopener noreferrer" aria-label={`Первоисточник: ${service.name} (откроется в новой вкладке)`} className={styles.source}>
                          Первоисточник <ArrowUpRight size={13} aria-hidden />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
