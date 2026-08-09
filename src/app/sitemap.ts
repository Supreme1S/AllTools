import type { MetadataRoute } from "next";
import { getAllServices } from "@/lib/catalog/queries";
import { getAllGuides } from "@/lib/mock-data";
import { SITE_URL } from "@/lib/site";

/** Дата последней синхронизации каталога — общий lastModified для карточек. */
async function catalogDate(): Promise<Date> {
  try {
    const { getCatalogStats } = await import("@/lib/catalog/queries");
    await getCatalogStats();
  } catch {
    // не критично: просто отдадим текущую дату
  }
  return new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = await catalogDate();

  const staticRoutes: MetadataRoute.Sitemap = (
    [
      { path: "/", changeFrequency: "daily", priority: 1 },
      { path: "/tools", changeFrequency: "daily", priority: 0.9 },
      { path: "/tierlist", changeFrequency: "weekly", priority: 0.9 },
      { path: "/ai", changeFrequency: "weekly", priority: 0.8 },
      { path: "/guides", changeFrequency: "weekly", priority: 0.8 },
      { path: "/more", changeFrequency: "monthly", priority: 0.5 },
      { path: "/methodology", changeFrequency: "monthly", priority: 0.4 },
      { path: "/conditions", changeFrequency: "monthly", priority: 0.3 },
      { path: "/news", changeFrequency: "weekly", priority: 0.4 },
    ] as const
  ).map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  let services: Awaited<ReturnType<typeof getAllServices>> = [];
  try {
    services = await getAllServices();
  } catch {
    // Каталог недоступен — отдаём хотя бы статические маршруты,
    // пустой sitemap лучше, чем упавшая сборка.
    return staticRoutes;
  }

  const toolRoutes: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${SITE_URL}/tools/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // У ИИ-сервисов есть отдельная страница разбора.
  const aiRoutes: MetadataRoute.Sitemap = services
    .filter((s) => s.category === "Нейросети")
    .map((s) => ({
      url: `${SITE_URL}/ai/${s.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  const guideRoutes: MetadataRoute.Sitemap = getAllGuides().map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...toolRoutes, ...aiRoutes, ...guideRoutes];
}
