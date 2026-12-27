"use client";

import { SearchField } from "@/components/search/SearchField";
import { filterSearch } from "@/lib/search";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import { getCategoryLabel } from "@/lib/catalog/top-platforms";
import { TIERLIST_LABELS, TIERLIST_REVIEW_DATE, type TierlistTier } from "@/lib/catalog/tierlist-review";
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
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openTiers, setOpenTiers] = useState<Set<string>>(
    () => new Set<string>(),
  );

  const [search, setSearch] = useState("");
  const [reviewedOnly, setReviewedOnly] = useState(false);
  const scopeTiers = reviewedOnly
    ? tiers.map((entry) => ({ ...entry, services: entry.services.filter((service) => service.review) }))
    : tiers;
  const displayedTiers = scopeTiers.map((entry) => ({
    ...entry,
    services: filterSearch(
      entry.services.filter((service) => !activeCategory || service.category === activeCategory),
      search,
      (service) => service.name,
      (service) => [
        service.slug, service.domain, getCategoryLabel(service.category), service.review?.fact, service.review?.check,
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
      (service) => service.category === nextCategory,
    )).map((entry) => entry.tier) : []));
  };

  const totalServices = scopeTiers.reduce((s, t) => s + t.services.length, 0);

  const reviewedCount = tiers.reduce((sum, tier) => sum + tier.services.filter((service) => service.review).length, 0);
  const toggleReviewedOnly = () => {
    if (!reviewedOnly) setOpenTiers(new Set(tiers.map((entry) => entry.tier)));
    setReviewedOnly(!reviewedOnly);
  };

  return (
    <div className="page-wrap">
      <h1 className="page-title">Тир-лист</h1>
      <p className="page-subtitle">
        Редакционная подборка сервисов. Сравнивайте тиры внутри одной категории:
        S у кошелька и S у биржи означают разные задачи, а не одинаковый уровень риска.
      </p>
      <details className={styles.method}>
        <summary>Как читать тир-лист</summary>
        <div>
          <p>Тиры обозначают, с каких вариантов редакция предлагает начать сравнение. Это не баллы, не аудит безопасности и не обещание доходности.</p>
          <p>При выборе смотрите на подходящие функции, затраты и доступность, хранение средств и условия выхода. Для биржи проверяйте пару и регион, для DeFi — контракт и параметры залога, для ИИ — конкретную модель и тариф.</p>
          <p>Пометка «Функции сверены» относится только к фактам под карточкой, а не ко всей площадке. Остальные позиции остаются в подборке без заявления о свежей проверке. Закрытые, сворачивающие работу и неподтверждённые в каталоге сервисы исключены.</p>
        </div>
      </details>

      <div className="section-search">
        <SearchField value={search} onChange={updateSearch}
          ariaLabel="Поиск в тир-листе" phrases={["Bybit", "кошелёк", "ончейн-аналитика"]} />
      </div>
      <div className={styles.reviewBar}>
        <label className={styles.toggle}>
          <input type="checkbox" checked={reviewedOnly} onChange={toggleReviewedOnly} />
          Только с первоисточником ({reviewedCount})
        </label>
        <span>Сверено <time dateTime={TIERLIST_REVIEW_DATE}>27 декабря 2026</time></span>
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
          const count = scopeTiers.reduce(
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

      {(search.trim() || reviewedOnly || activeCategory) && <p className="section-search-summary" role="status">Найдено в тир-листе: {matchCount}</p>}
      {matchCount === 0 && <p className="catalog-empty">Ничего не найдено. Измените запрос, категорию или снимите фильтр первоисточников.</p>}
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
                        <p className="catalog-card-domain">{getCategoryLabel(service.category)}</p>
                      </div>
                    </div>
                    {service.review ? (
                      <div className={styles.review}>
                        <span className={styles.verified}>Функции сверены</span>
                        <p>{service.review.fact}</p>
                        <p><strong>Перед выбором:</strong> {service.review.check}</p>
                      </div>
                    ) : (
                      <p className={styles.unreviewed}>Редакционная позиция · свежая сверка не отмечена.</p>
                    )}
                    <div className={styles.cardFoot}>
                      {service.review && (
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
