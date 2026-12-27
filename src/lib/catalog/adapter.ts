import { getEditorialOverride } from "@/lib/catalog/editorial";
import type { CatalogTool } from "@/lib/catalog/types";
import { normalizeCategoryKey } from "@/lib/catalog/category-labels";
import { buildLongDescription, buildShortDescription } from "@/lib/catalog/descriptions";
import { buildProtocolDeepDive } from "@/lib/catalog/facts";
import { resolveDisplayName } from "@/lib/catalog/display-name";
import { resolveProtocolIconUrl } from "@/lib/catalog/icons";
import { getTopPlatformMeta } from "@/lib/catalog/top-platforms";
import type { Service } from "@/types";

function inferCustody(tool: CatalogTool): string {
  const cat = (tool.category ?? "").toLowerCase();
  if (cat.includes("cex")) return "custodial";
  if (cat.includes("dex") && cat.includes("бирж")) return "non-custodial";
  if (cat.includes("кошел") || cat.includes("wallet")) return "non-custodial";
  if (cat.includes("defi")) return "non-custodial";
  return "hybrid";
}

export function catalogToolToService(tool: CatalogTool): Service {
  const syncedAt = new Date().toISOString();
  const revision = getEditorialOverride(tool.slug);
  const effectiveCategory = revision?.category ?? tool.category;
  const overrideOutbound = revision?.href === null || Boolean(revision?.linkLabel && revision.href);
  const websiteUrl = revision?.href === undefined ? tool.website_url : (revision.href ?? "");
  const short_description = revision?.content.short ?? buildShortDescription(tool);
  const deepDive = buildProtocolDeepDive(tool);
  return {
    id: tool.id,
    slug: tool.slug,
    name: revision?.title ?? resolveDisplayName(tool.name, tool.domain),
    domain: tool.domain,
    category: normalizeCategoryKey(effectiveCategory) ?? "Прочее",
    subcategory: tool.enrichment?.category ?? null,
    website_url: websiteUrl,
    referral_url: overrideOutbound || revision?.status ? null : tool.referral_url,
    outbound_url: revision?.href === undefined ? tool.outbound_url : overrideOutbound || revision?.status
      ? websiteUrl : (tool.referral_url ?? websiteUrl),
    editorial_status: revision?.status,
    editorial_link_label: revision?.linkLabel,
    editorial_source: revision?.source,
    referral_status: tool.referral_status,
    image: resolveProtocolIconUrl(tool.image ?? tool.enrichment?.logo, tool.domain),
    short_description,
    long_description: revision?.content.long ?? buildLongDescription(tool),
    detail_tagline: deepDive.tagline,
    detail_insights: deepDive.insights,
    custody_type: revision?.category || revision?.status ? "" : inferCustody(tool),
    supports_fiat: null, // Category alone does not establish fiat or regional availability.
    supports_p2p: null,
    sources: tool.sources,
    top_rank: getTopPlatformMeta(tool.domain)?.rank ?? null,
    tvl_usd: tool.enrichment?.tvl ?? null,
    created_at: syncedAt,
    updated_at: syncedAt,
  };
}

export function catalogToolsToServices(tools: CatalogTool[]): Service[] {
  return tools.map(catalogToolToService);
}
