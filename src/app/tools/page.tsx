import { AI_PROFILES } from "@/lib/ai/selector";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getDirectoryServices,
  getSortedCategories,
} from "@/lib/catalog/queries";
import { CatalogPageClient } from "./CatalogPageClient";

export const metadata: Metadata = {
  alternates: { canonical: "/tools" },
  title: "Каталог",
  description:
    "Биржи, DeFi, кошельки, AI и инфра — в одном каталоге. Человечные описания и прямые ссылки.",
};

export default async function ToolsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await searchParams;
  const services = await getDirectoryServices();
  // Some comparison profiles have no /tools page. Include them only in saved results.
  const slugs = new Set(services.map((service) => service.slug));
  const extra = AI_PROFILES.filter((profile) => !slugs.has(profile.slug)).map((profile) => ({
    id: profile.slug, slug: profile.slug, name: profile.name, domain: profile.domain,
    image: null, category: "Нейросети", subcategory: null,
    short_description: profile.summary, long_description: profile.models,
  }));
  const categories = getSortedCategories(services);

  return (
    <Suspense fallback={null}>
      <CatalogPageClient extra={extra} services={services} categories={categories} />
    </Suspense>
  );
}
