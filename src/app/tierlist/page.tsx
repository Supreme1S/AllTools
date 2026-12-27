import type { Metadata } from "next";
import { getTopServices } from "@/lib/catalog/queries";
import { getTierlistCategories, getCategoryLabel } from "@/lib/catalog/top-platforms";
import { buildTierlist } from "@/lib/catalog/tierlist-review";
import { ALL_TIER_REVIEW_ADDITIONS } from "@/lib/catalog/tierlist-review-additions";
import { TierListClient } from "./TierListClient";

export const metadata: Metadata = {
  alternates: { canonical: "/tierlist" },
  title: "Тир-лист",
  description: "Редакционная подборка AllTools по категориям: биржи, DeFi, кошельки, аналитика и ИИ. Сверенные функции со ссылками на первоисточники.",
};

export default async function TierListPage() {
  const tiers = buildTierlist(await getTopServices(), ALL_TIER_REVIEW_ADDITIONS);
  const categories = getTierlistCategories().map((key) => ({ key, label: getCategoryLabel(key) }));
  return <TierListClient tiers={tiers} categories={categories} />;
}
