// Shared text matching. The caller determines which section is searched.

/** Приводит строку к виду, пригодному для сравнения: нижний регистр, ё→е, схлопнутые пробелы. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[«»"'`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Синонимы: ключ — то, что набирает пользователь, значения — что искать дополнительно.
 * Ключи уже нормализованы (нижний регистр, е вместо ё).
 */
const SYNONYMS: Record<string, string[]> = {
  // категории и общие слова
  кошелек: ["wallet", "кошельки"],
  кошельки: ["wallet"],
  биржа: ["exchange", "биржи"],
  биржи: ["exchange"],
  обменник: ["обмен", "swap", "exchange"],
  обменники: ["обмен", "swap", "exchange"],
  прокси: ["proxy"],
  мост: ["bridge"],
  мосты: ["bridge"],
  нейросеть: ["ai", "нейросети"],
  нейросети: ["ai"],
  ии: ["ai"],
  аналитика: ["analytics"],
  игры: ["game", "gaming", "гейминг"],
  игра: ["game", "gaming"],
  стейкинг: ["staking", "stake"],
  фарминг: ["farming", "farm"],
  эйрдроп: ["airdrop", "дроп"],
  дроп: ["airdrop", "эйрдроп"],
  сервер: ["vps", "vds", "server"],
  серверы: ["vps", "vds", "server"],
  антидетект: ["antidetect", "antik"],
  карта: ["card", "карты"],
  карты: ["card"],

  // популярные бренды кириллицей
  бинанс: ["binance"],
  байбит: ["bybit"],
  бибит: ["bybit"],
  чатгпт: ["chatgpt"],
  чатгптплюс: ["chatgpt plus"],
  джемини: ["gemini"],
  гемини: ["gemini"],
  клод: ["claude"],
  дипсик: ["deepseek"],
  курсор: ["cursor", "grok build"],
  миджорни: ["midjourney"],
  копайлот: ["copilot"],
  про: ["pro"],
  плюс: ["plus"],
  эирдроп: ["airdrop", "аирдроп", "раздача"],
  дропы: ["airdrop", "аирдроп", "раздача"],
  аирдроп: ["airdrop", "эйрдроп", "раздача"],
  расчет: ["калькулятор", "рассчитать"],
  новость: ["новости", "лента"],
  крипта: ["крипто", "криптовалюты"],
  окх: ["okx"],
  юнисвап: ["uniswap"],
  юнисват: ["uniswap"],
  панкейк: ["pancakeswap"],
  метамаск: ["metamask"],
  метамаска: ["metamask"],
  фантом: ["phantom"],
  леджер: ["ledger"],
  трезор: ["trezor"],
  трастволлет: ["trust wallet", "trustwallet"],
  раббит: ["rabby"],
  рэбби: ["rabby"],
  солана: ["solana"],
  эфир: ["ethereum", "eth"],
  эфириум: ["ethereum"],
  биткоин: ["bitcoin", "btc"],
  битка: ["bitcoin", "btc"],
  арбитрум: ["arbitrum"],
  оптимизм: ["optimism"],
  полигон: ["polygon"],
  аптос: ["aptos"],
  косм: ["cosmos"],
  космос: ["cosmos"],
  хайперликвид: ["hyperliquid"],
  гиперликвид: ["hyperliquid"],
  пендл: ["pendle"],
  аав: ["aave"],
  аави: ["aave"],
  курв: ["curve"],
  лидо: ["lido"],
  джупитер: ["jupiter"],
  осмосис: ["osmosis"],
  телеграм: ["telegram", "tg"],
  тон: ["ton"],
};

/** Each word must match; synonyms replace that word rather than broadening the whole query. */
export function expandQuery(rawQuery: string): string[][] {
  const words = normalizeSearchText(rawQuery).split(" ").filter(Boolean);
  return [...new Set(words)].map((word) => [
    word,
    ...(Object.hasOwn(SYNONYMS, word) ? SYNONYMS[word]! : []).map(normalizeSearchText),
  ]);
}

export function buildHaystack(fields: (string | null | undefined)[]): string {
  return normalizeSearchText(fields.filter(Boolean).join(" "));
}

function hasTerm(haystack: string, word: string): boolean {
  // Avoid matching «AI» inside unrelated terms like «chain».
  if (word.length <= 2) return ` ${haystack} `.includes(` ${word} `);
  return haystack.includes(word);
}

export function haystackMatches(haystack: string, groups: string[][]): boolean {
  return groups.every((alternatives) => alternatives.some((word) => hasTerm(haystack, word)));
}

export function matchesSearch(fields: (string | null | undefined)[], rawQuery: string): boolean {
  return haystackMatches(buildHaystack(fields), expandQuery(rawQuery));
}

/** Return only matches, with title matches above incidental matches in descriptions. */
export function filterSearch<T>(
  items: readonly T[],
  rawQuery: string,
  title: (item: T) => string,
  fields: (item: T) => (string | null | undefined)[],
): T[] {
  const groups = expandQuery(rawQuery);
  if (!groups.length) return [...items];
  const query = normalizeSearchText(rawQuery);
  return items.flatMap((item) => {
    const name = normalizeSearchText(title(item));
    if (!haystackMatches(buildHaystack([name, ...fields(item)]), groups)) return [];
    const rank = name === query ? 3 : name.startsWith(query) ? 2 : haystackMatches(name, groups) ? 1 : 0;
    return [{ item, rank }];
  }).sort((a, b) => b.rank - a.rank).map(({ item }) => item);
}
