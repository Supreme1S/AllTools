/**
 * Дневные цены токенов.
 *
 * Раздачи почти никогда не приходят одной суммой: AEVO выдавался восемью
 * траншами за три месяца, и цена между первым и последним успела измениться
 * вдвое. Одна цена «на дату раздачи» на всю раздачу даёт заметную ошибку,
 * поэтому каждый транш оценивается по закрытию своего дня.
 *
 * Источник — публичные свечи Binance: ключа не требуют, а диапазон дат
 * отдаётся одним запросом, так что на токен уходит один вызов, а не по
 * одному на каждый транш.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
/** Максимум свечей за запрос у Binance. */
const MAX_CANDLES = 1000;

/** Котировки, в которых ищем пару. Первая найденная выигрывает. */
const QUOTES = ["USDT", "USDC"];

/**
 * Хосты Binance по порядку. Первым идёт публичный data-api: основной домен
 * отвечает не из всех регионов, и на Vercel запросы к нему возвращались
 * пустыми — отчёт показывал ноль вместо стоимости при получении.
 */
const HOSTS = [
  "https://data-api.binance.vision",
  "https://api.binance.com",
  "https://api-gcp.binance.com",
];

export type DailyPrices = Map<string, number>;

/** Ключ дня в UTC: YYYY-MM-DD. */
export function dayKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

const cache = new Map<string, Promise<DailyPrices>>();

async function fetchRange(symbol: string, from: number, to: number): Promise<DailyPrices> {
  const prices: DailyPrices = new Map();

  for (const host of HOSTS) {
    for (const quote of QUOTES) {
      try {
        const url =
          `${host}/api/v3/klines?symbol=${symbol}${quote}` +
          `&interval=1d&startTime=${from}&endTime=${to}&limit=${MAX_CANDLES}`;
        const response = await fetch(url, {
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
          cache: "no-store",
        });
        if (!response.ok) continue;

        const rows: unknown = await response.json();
        if (!Array.isArray(rows) || rows.length === 0) continue;

        for (const row of rows as unknown[][]) {
          const openTime = Number(row[0]);
          const close = Number(row[4]);
          if (Number.isFinite(openTime) && Number.isFinite(close)) {
            prices.set(dayKey(openTime), close);
          }
        }
        if (prices.size > 0) return prices;
      } catch {
        continue;
      }
    }
  }

  return prices;
}

/**
 * Дневные цены токена за период, покрывающий все переданные даты.
 * Пустая карта означает «пары на бирже нет» — это не ошибка, а отсутствие данных.
 */
export function getDailyPrices(symbol: string, timestamps: number[]): Promise<DailyPrices> {
  if (timestamps.length === 0) return Promise.resolve(new Map());

  // Границы округляем на сутки в обе стороны: свеча дня начинается в полночь UTC,
  // а транш мог прийти в любой момент этих суток.
  const from = Math.min(...timestamps) - DAY_MS;
  const to = Math.max(...timestamps) + DAY_MS;
  const key = `${symbol}:${dayKey(from)}:${dayKey(to)}`;

  const cached = cache.get(key);
  if (cached) return cached;

  const pending = fetchRange(symbol, from, to);
  cache.set(key, pending);
  return pending;
}

/**
 * Цена на конкретный день. Если свечи ровно за этот день нет (пауза в торгах,
 * листинг позже), берём ближайшую доступную в пределах недели.
 */
export function priceOnDay(prices: DailyPrices, timestamp: number): number | null {
  for (let shift = 0; shift <= 7; shift++) {
    const back = prices.get(dayKey(timestamp - shift * DAY_MS));
    if (back !== undefined) return back;
    const forward = prices.get(dayKey(timestamp + shift * DAY_MS));
    if (forward !== undefined) return forward;
  }
  return null;
}
