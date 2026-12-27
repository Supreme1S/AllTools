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
  const categories = getSortedCategories(services);

  return (
    <Suspense fallback={null}>
      <CatalogPageClient services={services} categories={categories} />
    </Suspense>
  );
}
