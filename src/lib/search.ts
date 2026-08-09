/**
 * Поиск по каталогу.
 *
 * Решает три проблемы простого `includes()`:
 *  1. «кошелек» без ё не находил «кошелёк» — а в текстах он везде с ё;
 *  2. «бинанс» кириллицей не находил Binance;
 *  3. искали только по короткому описанию, минуя основной разбор.
 */

/** Приводит строку к виду, пригодному для сравнения: нижний регистр, ё→е, схлопнутые пробелы. */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[«»"'`]/g, "")
    .replace(/\s+/g, " ")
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

/**
 * Разворачивает запрос в набор строк для поиска: сам запрос плюс синонимы.
 * Синоним подхватывается и когда пользователь набрал слово целиком,
 * и когда оно является частью запроса («кошелек ledger»).
 */
export function expandQuery(rawQuery: string): string[] {
  const q = normalizeSearchText(rawQuery);
  if (!q) return [];

  const variants = new Set<string>([q]);
  const words = q.split(" ").filter(Boolean);

  for (const key of Object.keys(SYNONYMS)) {
    const matchedWholeWord = words.includes(key);
    const matchedPrefix = words.some((w) => w.length >= 3 && key.startsWith(w));
    if (matchedWholeWord || q.includes(key) || matchedPrefix) {
      for (const alt of SYNONYMS[key]!) variants.add(normalizeSearchText(alt));
    }
  }

  return [...variants];
}

/**
 * Склеивает поля в одну нормализованную строку.
 * Считается один раз на элемент — не на каждое нажатие клавиши.
 */
export function buildHaystack(fields: (string | null | undefined)[]): string {
  return normalizeSearchText(fields.filter(Boolean).join(" "));
}

/** Совпадает ли уже нормализованная строка с любым из вариантов запроса. */
export function haystackMatches(haystack: string, variants: string[]): boolean {
  if (variants.length === 0) return true;
  if (!haystack) return false;
  return variants.some((v) => haystack.includes(v));
}

/**
 * Совпадает ли набор полей с запросом. Удобно для разовых проверок;
 * для списков используй buildHaystack + expandQuery + haystackMatches.
 */
export function matchesSearch(fields: (string | null | undefined)[], rawQuery: string): boolean {
  return haystackMatches(buildHaystack(fields), expandQuery(rawQuery));
}
