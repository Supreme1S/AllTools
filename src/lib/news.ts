/**
 * Лента крипто-новостей.
 *
 * Собирается из открытых RSS русскоязычных изданий — ключей и подписок не нужно.
 * Берём только заголовок, ссылку, дату и короткий анонс: полные тексты остаются
 * у источника, каждая карточка ведёт на оригинал.
 *
 * Парсер тут свой и намеренно простой: RSS у всех четырёх источников — обычный
 * WordPress, тянуть ради него зависимость смысла нет.
 */

export interface NewsSource {
  id: string;
  title: string;
  url: string;
}

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  summary: string;
  image: string | null;
  publishedAt: string;
  sourceId: string;
  sourceTitle: string;
}

export const NEWS_SOURCES: NewsSource[] = [
  { id: "forklog", title: "ForkLog", url: "https://forklog.com/feed" },
  { id: "beincrypto", title: "BeInCrypto", url: "https://ru.beincrypto.com/feed/" },
  { id: "incrypted", title: "Incrypted", url: "https://incrypted.com/feed/" },
  { id: "happycoin", title: "Happycoin", url: "https://happycoin.club/feed/" },
];

/** Сколько новостей отдаём наружу. */
export const NEWS_LIMIT = 40;

/** Сколько ждём каждый источник — медленный не должен держать всю ленту. */
const FETCH_TIMEOUT_MS = 6000;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  laquo: "«",
  raquo: "»",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
};

function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#")) {
      const match = code.match(/^#(?:x([0-9a-f]+)|([0-9]+))$/i);
      if (!match) return whole;
      const point = match[1] ? parseInt(match[1], 16) : parseInt(match[2], 10);
      return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff)
        ? String.fromCodePoint(point)
        : "\uFFFD";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

function stripCdata(value: string): string {
  const cdata = value.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return cdata ? cdata[1]! : value;
}

/** Достаёт содержимое первого тега с таким именем. */
function tag(block: string, name: string): string | null {
  const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? stripCdata(match[1]!).trim() : null;
}

function toPlainText(html: string): string {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function firstImage(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!match) return null;
  const src = decodeEntities(match[1]!);
  return src.startsWith("https://") ? src : null;
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Разбирает RSS одного источника. Кривые элементы просто пропускаем. */
export function parseFeed(xml: string, source: NewsSource): NewsItem[] {
  const items: NewsItem[] = [];

  for (const match of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const block = match[0];
    const title = tag(block, "title");
    const link = tag(block, "link");
    if (!title || !link || !link.startsWith("https://")) continue;

    const rawDescription = tag(block, "description") ?? "";
    const content = tag(block, "content:encoded") ?? "";
    const published = tag(block, "pubDate");
    const date = published ? new Date(published) : new Date(NaN);

    // A missing date is not evidence that a story was published today.
    if (!Number.isFinite(date.getTime())) continue;
    items.push({
      id: `${source.id}:${tag(block, "guid") ?? link}`,
      title: clip(toPlainText(title), 160),
      link,
      summary: clip(toPlainText(rawDescription), 180),
      image: firstImage(rawDescription) ?? firstImage(content),
      publishedAt: date.toISOString(),
      sourceId: source.id,
      sourceTitle: source.title,
    });
  }

  return items;
}

async function fetchSource(source: NewsSource, revalidate: number): Promise<NewsItem[]> {
  try {
    const response = await fetch(source.url, {
      headers: {
        // Без внятного User-Agent часть изданий отдаёт 403.
        "user-agent": "Mozilla/5.0 (compatible; AllToolsNewsBot/1.0; +https://alltools.tools)",
        accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate },
    });
    if (!response.ok) return [];
    return parseFeed(await response.text(), source);
  } catch {
    // Источник лёг или не уложился в таймаут — лента живёт на остальных.
    return [];
  }
}

/** Собирает общую ленту: все источники параллельно, без дублей, свежее сверху. */
export async function fetchNews(revalidate: number): Promise<NewsItem[]> {
  const batches = await Promise.all(NEWS_SOURCES.map((s) => fetchSource(s, revalidate)));

  const seen = new Set<string>();
  const merged: NewsItem[] = [];
  for (const item of batches.flat()) {
    const key = item.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  merged.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return merged.slice(0, NEWS_LIMIT);
}
