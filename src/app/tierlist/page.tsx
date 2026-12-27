import type { Metadata } from "next";
import { getTopServices } from "@/lib/catalog/queries";
import { getTopPlatformMeta, getTierlistCategories, getCategoryLabel } from "@/lib/catalog/top-platforms";
import { TierListClient } from "./TierListClient";
import type { TierEntry, Service } from "@/types";
import { TIER_CONFIG, TIER_ORDER } from "@/lib/constants";

export const metadata: Metadata = {
  alternates: { canonical: "/tierlist" },
  title: "Тир-лист",
  description:
    "Редакционный рейтинг по уровням от S до D: биржи, DeFi, кошельки, аналитика, инфраструктура и ИИ.",
};

function assignTiers(services: Service[]): TierEntry[] {
  const tiered: Record<string, Service[]> = { S: [], A: [], B: [], C: [], D: [] };

  for (const service of services) {
    if (service.editorial_status) continue;
    const meta = getTopPlatformMeta(service.domain);
    if (!meta) continue;
    tiered[meta.tier].push(service);
  }

  for (const tier of TIER_ORDER) {
    tiered[tier].sort((a, b) => {
      const ma = getTopPlatformMeta(a.domain)!;
      const mb = getTopPlatformMeta(b.domain)!;
      return ma.order - mb.order;
    });
  }

  return TIER_ORDER.map((tier) => ({
    tier,
    services: tiered[tier],
    min_score: TIER_CONFIG[tier],
    color: "",
    bg_color: "",
    border_color: "",
  }));
}

const TIER_LABELS: Record<string, string> = {
  S: "Лидеры в своих категориях, но не без рисков",
  A: "Сильные площадки с отдельными ограничениями",
  B: "Надёжные решения с осознанными компромиссами",
  C: "Площадки для отдельных задач: прежде чем пользоваться, проверьте условия",
  D: "Нишевые инструменты и зона риска",
};

export default async function TierListPage() {
  const services = await getTopServices();
  const tiers = assignTiers(services);
  const categories = getTierlistCategories().map((cat) => ({
    key: cat,
    label: getCategoryLabel(cat),
  }));

  return <TierListClient tiers={tiers} categories={categories} labels={TIER_LABELS} />;
}
