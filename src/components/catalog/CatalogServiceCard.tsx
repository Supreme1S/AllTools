import { CompareButton } from "@/components/catalog/CompareProvider";
import compareStyles from "@/app/ai/ai-directory.module.css";
import { FavoriteButton } from "@/components/catalog/Favorites";
import favoriteStyles from "./Favorites.module.css";
import Link from "next/link";
import { ProtocolIcon } from "@/components/ProtocolIcon";
import { SERVICE_STATUS } from "@/lib/catalog/service-link";
import type { Service } from "@/types";

/** Сколько карточек анимируем на входе — примерно один экран на широком мониторе. */
const ENTRANCE_ANIMATED_COUNT = 24;

export function CatalogServiceCard({
  service,
  index,
  href,
}: {
  service: Pick<Service, "slug" | "name" | "domain" | "image" | "short_description" | "category" | "editorial_status">;
  index: number;
  href?: string;
}) {
  // Анимируем появление только у карточек первого экрана.
  // Раньше класс висел на всех — в каталоге это 883 элемента, которые
  // стартовали одним залпом (лесенка задержек обрывается на 12-й),
  // да ещё и держались в opacity: 0 далеко за пределами экрана.
  const animateEntrance = index < ENTRANCE_ANIMATED_COUNT;

  return (
    <div
      className={compareStyles.cardEntry + " " + (
        animateEntrance
          ? `catalog-card-shell catalog-card-enter stagger-${Math.min(index + 1, 12)}`
          : "catalog-card-shell"
      )}
    >
      <Link href={href ?? `/tools/${service.slug}`} className={favoriteStyles.link}>
      <article className="catalog-card">
        <div className="catalog-card-head">
          <ProtocolIcon
            name={service.name}
            image={service.image}
            domain={service.domain}
            size={52}
            className="catalog-card-icon"
          />
          <div className="catalog-card-head-text">
            <h2 className="catalog-card-name">{service.name}</h2>
            <p className="catalog-card-domain">{service.domain}</p>
            {service.editorial_status && <span className="catalog-card-badge">{SERVICE_STATUS[service.editorial_status]}</span>}
          </div>
        </div>

        <p className="catalog-card-desc">{service.short_description}</p>

        <div className="catalog-card-foot">
          <span className="catalog-card-category">{service.category}</span>
        </div>
      </article>
      </Link>
      <CompareButton slug={service.slug} name={service.name} />
      <FavoriteButton slug={service.slug} name={service.name} />
    </div>
  );
}
