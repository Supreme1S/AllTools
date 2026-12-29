"use client";

import { Count,useReflow } from "@/components/Motion";
import { FavoriteFilter, FavoritesHint, useFavorites } from "@/components/catalog/Favorites";
import favoriteStyles from "@/components/catalog/Favorites.module.css";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { updateView } from "@/hooks/useDirectoryView";
import { formatCategoryTabLabel } from "@/lib/catalog/category-labels";
import { CatalogServiceCard } from "@/components/catalog/CatalogServiceCard";
import { SearchField } from "@/components/search/SearchField";
import { buildHaystack, expandQuery, haystackMatches, normalizeSearchText } from "@/lib/search";
import { russianPlural } from "@/lib/utils";
import type { Service } from "@/types";

const PAGE_SIZE = 60;

export function CatalogPageClient({
  services: directory,
  extra,
  categories,
}: {
  services: Service[];
  extra: Pick<Service, "id" | "slug" | "category" | "image" | "name" | "domain" | "short_description" | "long_description" | "subcategory" | "detail_tagline">[];
  categories: string[];
}) {
  useReflow();
  const params = useSearchParams();
  const favorites = useFavorites();
  const savedOnly = params.get("saved") === "1";
  const saved = useMemo(() => [...directory, ...extra].filter((s) => favorites.has(s.slug)), [directory, extra, favorites]);
  const services = savedOnly ? saved : directory;
  const search = params.get("q") ?? "";
  const requestedCategory = params.get("category");
  const activeCategory = requestedCategory && categories.includes(requestedCategory) ? requestedCategory : null;
  const requestedCount = Number(params.get("show"));
  const visibleCount = Number.isSafeInteger(requestedCount)
    ? Math.max(PAGE_SIZE, Math.min(services.length, requestedCount))
    : PAGE_SIZE;

  function updateSearch(next: string) {
    updateView({ q: next || null, show: null });
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    services.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [services]);

  const totalCount = services.length;

  // Нормализованный текст для поиска считаем один раз на список,
  // а не заново на каждое нажатие клавиши.
  const searchIndex = useMemo(
    () =>
      services.map((s) =>
        buildHaystack([
          s.name,
          s.domain,
          s.category,
          s.subcategory,
          s.short_description,
          s.detail_tagline,
          s.long_description,
        ]),
      ),
    [services],
  );

  const filtered = useMemo(() => {
    const variants = expandQuery(search);
    const matches = services.filter((s, i) => {
      if (activeCategory && s.category !== activeCategory) return false;
      if (variants.length === 0) return true;
      return haystackMatches(searchIndex[i]!, variants);
    });
    if (!variants.length) return matches;
    const query = normalizeSearchText(search);
    const rank = (s: Pick<Service, "name">) => {
      const title = normalizeSearchText(s.name);
      return title === query ? 3 : title.startsWith(query) ? 2 : haystackMatches(title, variants) ? 1 : 0;
    };
    return matches.sort((a, b) => rank(b) - rank(a));
  }, [services, searchIndex, activeCategory, search]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="page-wrap catalog-page">
      <header className="catalog-hero">
        <div className={favoriteStyles.title}>
          <h1 className="page-title">Каталог</h1>
          <FavoriteFilter count={saved.length} active={savedOnly} />
        </div>
        {savedOnly ? <FavoritesHint count={saved.length} /> : <p className="catalog-lead">
          {totalCount.toLocaleString("ru-RU")} {russianPlural(totalCount, ["сервис", "сервиса", "сервисов"])}. Сравнивайте описания, категории и условия. Перед регистрацией проверьте актуальные условия на сайте сервиса.
        </p>}
      </header>

      <div className="catalog-toolbar">
        <div className="catalog-tabs-stage">
          <div className="tab-bar catalog-tabs">
          <button
            type="button"
            className={`tab ${activeCategory === null ? "tab-active" : ""}`}
            aria-pressed={activeCategory === null}
            onClick={() => updateView({ category: null, show: null })}
          >
            Все ({totalCount})
          </button>
          {categories.filter((cat) => !savedOnly || categoryCounts[cat] || cat === activeCategory).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab ${activeCategory === cat ? "tab-active" : ""}`}
              aria-pressed={activeCategory === cat}
              onClick={() => updateView({ category: activeCategory === cat ? null : cat, show: null })}
            >
              {formatCategoryTabLabel(cat, categoryCounts[cat] || 0)}
            </button>
          ))}
          </div>
        </div>

        <div className="catalog-search-stage">
          <SearchField
            className="catalog-search"
            value={search}
            onChange={updateSearch}
            onSubmit={(next) => updateView({ q: next || null })}
            ariaLabel="Поиск в каталоге"
          />
        </div>
      </div>

      {(search.trim() || activeCategory) && <p className="section-search-summary" role="status">Найдено в каталоге: <Count value={filtered.length} /></p>}
      <div className="catalog-card-grid">
        {visible.map((s, i) => (
          <CatalogServiceCard key={s.id} service={s} index={i} href={savedOnly && s.category === "Нейросети" ? `/ai/${s.slug}` : undefined} />
        ))}
      </div>

      {hasMore && (
        <div className="catalog-load-more">
          <button
            type="button"
            className="catalog-load-more-btn"
            onClick={() => updateView({ show: String(Math.min(filtered.length, visibleCount + PAGE_SIZE)) })}
          >
            Показать ещё ({filtered.length - visibleCount})
          </button>
        </div>
      )}

      {filtered.length === 0 && (!savedOnly || saved.length > 0) && (
        <p className="catalog-empty">
          Ничего не нашлось — попробуй другой запрос или сбрось фильтр.
        </p>
      )}
    </div>
  );
}
