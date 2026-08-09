import { fetchNews, NEWS_SOURCES } from "@/lib/news";

/** Ленту обновляем раз в 15 минут — чаще дёргать чужие RSS незачем. */
export const revalidate = 900;

export async function GET() {
  const items = await fetchNews(revalidate);

  return Response.json(
    {
      items,
      sources: NEWS_SOURCES.map((s) => ({ id: s.id, title: s.title })),
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "cache-control": `public, s-maxage=${revalidate}, stale-while-revalidate=${revalidate * 4}`,
      },
    },
  );
}
