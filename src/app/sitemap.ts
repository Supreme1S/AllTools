import type { MetadataRoute } from "next";
import { getAllServices } from "@/lib/catalog/queries";
import { getAllGuides } from "@/lib/mock-data";
import { AI_PROFILES } from "@/lib/ai/selector";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["/", "/tools", "/tierlist", "/ai", "/guides", "/more", "/methodology", "/news"];
  const services = await getAllServices().catch(() => []);
  const guides = getAllGuides().filter((guide) => guide.published);

  const aiSlugs = new Set([...services.filter((service) => service.category === "Нейросети").map((service) => service.slug), ...AI_PROFILES.map(({ slug }) => slug)]);

  // The catalog snapshot's sync time is not a verified per-page edit date.
  return [
    ...routes,
    ...services.map((service) => `/tools/${service.slug}`),
    ...[...aiSlugs].map((slug) => `/ai/${slug}`),
    ...guides.map((guide) => `/guides/${guide.slug}`),
  ].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
