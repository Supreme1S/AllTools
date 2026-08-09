"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatCategoryTabLabel } from "@/lib/catalog/category-labels";
import { CatalogServiceCard } from "@/components/catalog/CatalogServiceCard";
import { SearchField } from "@/components/search/SearchField";
import { buildHaystack, expandQuery, haystackMatches } from "@/lib/search";
import type { Service } from "@/types";

const PAGE_SIZE = 10000;

export function CatalogPageClient({
  services,
  categories,
  initialSearch = "",
}: {
  services: Service[];
  categories: string[];
  initialSearch?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setSearch(searchParams.get("q") ?? initialSearch);
  }, [searchParams, initialSearch]);

  function updateSearch(next: string) {
    setSearch(next);
    setVisibleCount(PAGE_SIZE);
  }

  function commitSearch(raw?: string) {
    const trimmed = (raw ?? search).trim();
    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    const qs = params.toString();
    router.replace(qs ? `/tools?${qs}` : "/tools", { scroll: false });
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
    return services.filter((s, i) => {
      if (activeCategory && s.category !== activeCategory) return false;
      if (variants.length === 0) return true;
      return haystackMatches(searchIndex[i]!, variants);
    });
  }, [services, searchIndex, activeCategory, search]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="page-wrap catalog-page">
      <header className="catalog-hero">
        <h1 className="page-title">Каталог</h1>
        <p className="catalog-lead">
          {totalCount} сервисов, собранных вручную. Без мусора и партнёрских подборок — только то, чем пользуюсь сам или проверил лично.
        </p>
      </header>

      <div className="catalog-toolbar">
        <div className="catalog-tabs-stage">
          <div className="tab-bar catalog-tabs">
          <button
            type="button"
            className={`tab ${activeCategory === null ? "tab-active" : ""}`}
            onClick={() => {
              setActiveCategory(null);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            Все ({totalCount})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab ${activeCategory === cat ? "tab-active" : ""}`}
              onClick={() => {
                setActiveCategory(activeCategory === cat ? null : cat);
                setVisibleCount(PAGE_SIZE);
              }}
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
            onSubmit={commitSearch}
            ariaLabel="Поиск в каталоге"
          />
        </div>
      </div>

      <div className="catalog-card-grid">
        {visible.map((s, i) => (
          <CatalogServiceCard key={s.id} service={s} index={i} />
        ))}
      </div>

      {hasMore && (
        <div className="catalog-load-more">
          <button
            type="button"
            className="catalog-load-more-btn"
            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
          >
            Показать ещё ({filtered.length - visibleCount})
          </button>
        </div>
      )}

      {filtered.length === 0 && (
        <p className="catalog-empty">
          Ничего не нашлось — попробуй другой запрос или сбрось фильтр.
        </p>
      )}
    </div>
  );
}
