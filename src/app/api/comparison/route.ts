import { compareServices } from "@/lib/catalog/comparison";

export async function GET(request: Request) {
  const slugs = [...new Set(new URL(request.url).searchParams.get("ids")?.split(","))];
  if (!slugs.length || slugs.length > 10 || slugs.some((id) => !id || id.length > 160)) {
    return Response.json([], { status: 400 });
  }
  const items = await compareServices(slugs);
  return Response.json(items, { headers: { "Cache-Control": "private, max-age=120" } });
}
