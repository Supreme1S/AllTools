import type { MetadataRoute } from "next";
import { getAllServices } from "@/lib/catalog/queries";
import { getAllGuides } from "@/lib/mock-data";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["/", "/tools", "/tierlist", "/ai", "/guides", "/more", "/methodology", "/news"];
  const services = await getAllServices().catch(() => []);
  const guides = getAllGuides().filter((guide) => guide.published);

  // The catalog snapshot's sync time is not a verified per-page edit date.
  return [
    ...routes,
    ...services.map((service) => `/tools/${service.slug}`),
    ...services.filter((service) => service.category === "Нейросети").map((service) => `/ai/${service.slug}`),
    ...guides.map((guide) => `/guides/${guide.slug}`),
  ].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
