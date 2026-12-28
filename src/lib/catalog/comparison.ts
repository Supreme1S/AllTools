import { AI_PROFILES } from "@/lib/ai/selector";
import { getDirectoryServices } from "./queries";
import { buildTierlist } from "./tierlist-review";
import { ALL_TIER_REVIEW_ADDITIONS } from "./tierlist-review-additions";
import { SERVICE_STATUS } from "./service-link";

// Public base schedules. Never infer fees or custody from the category.
const spot = new Map([
  ["binance", { level: "Regular User", maker: "0,10%", taker: "0,10%", href: "https://www.binance.com/en/fee/trading" }],
  ["bybit", { level: "VIP 0", maker: "0,10%", taker: "0,10%", href: "https://www.bybit.com/en/help-center/article/Trading-Fee-Structure" }],
  ["okx", { level: "Regular user", maker: "0,08%", taker: "0,10%", href: "https://www.okx.com/fees" }],
]);

const networks = new Map([
  ["trust-wallet", { examples: "Bitcoin, Ethereum, Solana, BNB Smart Chain, Polygon", href: "https://trustwallet.com/download" }],
  ["metamask", { examples: "Bitcoin, Ethereum, Solana, Arbitrum, Base, Linea", href: "https://metamask.io/en-GB/news/ethereums-multichain-wallet" }],
  ["phantom", { examples: "Bitcoin, Ethereum, Solana, Base, Polygon, BNB Chain", href: "https://help.phantom.com/articles/41372840389651" }],
]);

export async function compareServices(slugs: string[]) {
  const services = await getDirectoryServices();
  const tiers = buildTierlist(services, ALL_TIER_REVIEW_ADDITIONS);
  return slugs.flatMap((slug) => {
    const service = services.find((s) => s.slug === slug);
    const ai = AI_PROFILES.find((p) => p.slug === slug);
    if (!service && !ai) return [];
    const group = tiers.find((g) => g.services.some((s) => s.slug === slug));
    const ranked = group?.services.find((s) => s.slug === slug);
    const fee = spot.get(slug);
    const wallet = networks.get(slug);
    const category = ai ? "Нейросети" : service!.category;
    const review = ranked?.review;
    const sources = [...(ai?.sources ?? [])];
    if (fee) sources.push({ label: "Комиссии", href: fee.href });
    if (wallet) sources.push({ label: "Сети", href: wallet.href });
    const official = review?.source || service?.editorial_source;
    if (official && !sources.some((s) => s.href === official)) sources.push({ label: "Первоисточник", href: official });
    const insight = (kind: "warning" | "tip") => service?.detail_insights?.find((i) => i.kind === kind)?.text;
    return [{
      slug, name: ai?.name ?? service!.name, category, domain: ai?.domain ?? service!.domain,
      href: `/${category === "Нейросети" ? "ai" : "tools"}/${slug}`,
      summary: ai?.summary ?? service!.short_description,
      status: service?.editorial_status ? SERVICE_STATUS[service.editorial_status] : undefined,
      feature: review?.fact, scenario: review?.scenario,
      tier: group?.tier, reason: ranked?.rationale,
      check: review?.check || insight("warning") || insight("tip"),
      level: fee?.level, maker: fee?.maker, taker: fee?.taker, networks: wallet?.examples,
      models: ai?.models, plan: ai?.plan, api: ai?.api, region: ai?.region, sources,
    }];
  });
}

export type ComparisonItem = Awaited<ReturnType<typeof compareServices>>[number];
