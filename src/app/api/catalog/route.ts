import { NextResponse } from "next/server";
import { readCatalogSnapshot } from "@/lib/catalog/storage";
import { catalogToolToService } from "@/lib/catalog/adapter";
import { getServiceLink } from "@/lib/catalog/service-link";
import type { Service } from "@/types";

export const dynamic = "force-dynamic";

function toPublicTool(tool: Service) {
  const link = getServiceLink(tool);
  return {
    id: tool.id,
    slug: tool.slug,
    name: tool.name,
    domain: tool.domain,
    category: tool.category,
    image: tool.image,
    description: tool.short_description,
    website_url: tool.website_url,
    outbound_url: link?.href ?? "",
    has_referral: Boolean(link?.rel.startsWith("sponsored ")),
    editorial_status: tool.editorial_status,
  };
}

export async function GET(request: Request) {
  const snapshot = await readCatalogSnapshot();
  if (!snapshot) {
    return NextResponse.json(
      {
        error: "Каталог пока недоступен.",
      },
      { status: 404 },
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase().trim() ?? "";
  const category = searchParams.get("category")?.toLowerCase().trim() ?? "";
  const withReferral = searchParams.get("with_referral") === "1";

  const published = snapshot.tools.map(catalogToolToService).map(toPublicTool);
  let items = published;

  if (q) {
    items = items.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.domain.toLowerCase().includes(q),
    );
  }

  if (category) {
    items = items.filter((tool) =>
      (tool.category ?? "").toLowerCase().includes(category),
    );
  }

  if (withReferral) {
    items = items.filter((tool) => tool.has_referral);
  }

  return NextResponse.json({
    syncedAt: snapshot.syncedAt,
    stats: { ...snapshot.stats, with_referral: published.filter((tool) => tool.has_referral).length },
    count: items.length,
    items,
  });
}
