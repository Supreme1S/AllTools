import { CATEGORY_KEYS as C } from "./category-labels";
import { getTopPlatformMeta, type TopPlatformMeta } from "./top-platforms";
import type { Service } from "@/types";

export const TIERLIST_REVIEW_DATE = "2026-12-27";

type Review = {
  source: `https://${string}`;
  fact: string;
  check: string;
  category?: string;
};

// Public documentation verifies product features, not a platform's safety or tier.
export const TIERLIST_REVIEWS: Record<string, Review> = {
  binance: {
    source: "https://www.binance.com/en/proof-of-reserves",
    fact: "Публикует подтверждение резервов для перечисленных активов.",
    check: "Условия для вашей страны, комиссии нужной пары и вывод. Подтверждение резервов не заменяет проверку всех обязательств.",
  },
  bybit: {
    source: "https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Unified-Trading-Account",
    fact: "Объединённый торговый аккаунт позволяет работать с несколькими типами продуктов из одного счёта.",
    check: "Активы в обеспечении, режим маржи и ограничения по стране. Не путайте изолированную и кросс-маржу.",
  },
  kraken: {
    source: "https://www.kraken.com/proof-of-reserves",
    fact: "Публикует снимки резервов для определённых активов и позволяет сверить включение своего баланса.",
    check: "Дату снимка, охваченные активы и доступные способы ввода и вывода.",
  },
  coinbase: {
    source: "https://www.coinbase.com/advanced-trade",
    fact: "У Coinbase есть отдельный интерфейс Advanced с торговыми инструментами.",
    check: "Какие рынки и комиссии доступны в вашей юрисдикции. Содержание на бирже остаётся кастодиальным.",
  },
  mexc: {
    source: "https://www.mexc.com/announcements/article/kyc-verification-required-for-platform-access-17827791535077",
    fact: "Площадка указывает, что без верификации доступ к торговле и выводу ограничен.",
    check: "Пройдите проверку применимых условий перед пополнением; старые инструкции «без KYC» не считаем действующими.",
  },
  backpack: {
    source: "https://support.backpack.exchange/technical-docs/onboarding",
    fact: "Backpack Exchange требует создать аккаунт и подтвердить личность до торговли. Это не рейтинг одноимённого кошелька.",
    check: "Доступность аккаунта, конкретных инструментов и вывода в вашей стране.",
  },
  standx: {
    source: "https://docs.standx.com/",
    fact: "Ончейн-площадка с бессрочными контрактами и собственным активом DUSD.",
    check: "Риск обеспечения DUSD, ликвидность своей пары и условия ликвидации.",
    category: C.DEX,
  },
  hyperliquid: {
    source: "https://hyperliquid.gitbook.io/hyperliquid-docs/trading/contract-specifications",
    fact: "Бессрочные контракты используют фандинг для сближения с ценой базового рынка.",
    check: "Детали конкретного рынка, фандинг и правила ликвидации; не ориентируйтесь только на тикер.",
  },
  jupiter: {
    source: "https://developers.jup.ag/docs/swap",
    fact: "Агрегатор обменов Solana запрашивает котировки у разных источников ликвидности.",
    check: "Итоговый маршрут, минимальное получение и разброс между котировкой и исполнением.",
  },
  uniswap: {
    source: "https://developers.uniswap.org/docs/get-started/concepts/how-uniswap-works",
    fact: "AMM для ончейн-обменов и предоставления ликвидности; это не биржевой стакан.",
    check: "Контракт токена, комиссию пула, сеть и итоговую стоимость обмена.",
  },
  ostium: {
    source: "https://docs.ostium.com/traders/welcome",
    fact: "Ончейн-площадка даёт доступ к бессрочным инструментам на валюты, сырьё и другие рынки. Это не покупка базового актива.",
    check: "Часы базового рынка, фандинг и режим исполнения на гэпах.",
    category: C.DEX,
  },
  aave: {
    source: "https://aave.com/help/borrowing/liquidations",
    fact: "Рынки кредитования под залог. Уровень обеспечения позиции отслеживается через health factor.",
    check: "Доступные рынки, параметры залога, заёмную ставку и порог ликвидации.",
  },
  safe: {
    source: "https://docs.safe.global/home",
    fact: "Смарт-аккаунт для совместного управления активами с настраиваемыми владельцами и правилами подписания.",
    check: "Набор подписантов, порог подписей и порядок восстановления доступа.",
  },
  trezor: {
    source: "https://trezor.io/guides/backups-recovery/general-standards/keeping-your-wallet-backup-safe",
    fact: "Аппаратный кошелёк для самостоятельного хранения с отдельной резервной копией.",
    check: "Поддержку своей сети и безопасное хранение копии отдельно от устройства.",
  },
  "defi-llama": {
    source: "https://docs.llama.fi/faqs/frequently-asked-questions",
    fact: "Сводит TVL, объёмы, комиссии и другие показатели; частота обновления зависит от показателя и протокола.",
    check: "Что именно считается в выбранной метрике, одинаковую дату и частоту обновления.",
  },
  dune: {
    source: "https://dune.com/docs/web-app/query-editor",
    fact: "SQL-редактор для запросов к индексированным ончейн-данным и создания визуализаций.",
    check: "Источники таблиц, интервал обновления и ограничения на вычисления.",
  },
  tradingview: {
    source: "https://www.tradingview.com/pine-script-docs/welcome/",
    fact: "Pine Script позволяет писать индикаторы и стратегии, которые работают на графиках платформы.",
    check: "Поставщика свечей, лимиты плана и допущения бэктеста об исполнении.",
  },
  pendle: {
    source: "https://docs.pendle.finance/pendle-v2/Introduction",
    fact: "Разделяет позицию на право на базовую стоимость (PT) и право на доход (YT).",
    check: "Срок погашения и ликвидность. Доходность YT не фиксирована.",
  },
  arbitrum: {
    source: "https://docs.arbitrum.io/get-started/overview",
    fact: "Arbitrum One и Nova — разные сети. Официальный мост поддерживает перевод ETH и токенов между Ethereum и сетями Arbitrum.",
    check: "Сеть получателя, условия и длительность вывода по вашему мосту.",
  },
  chatgpt: {
    source: "https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt",
    fact: "Доступные модели и режимы зависят от продукта и плана; чат и API — разные способы доступа.",
    check: "Модель в своём меню, лимиты плана и стоимость API отдельно.",
  },
  claude: {
    source: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
    fact: "Anthropic выпустила Opus 5.6 и Sonnet 5.6 для задач рассуждения, работы с кодом и документами.",
    check: "Доступность нужной модели в чате, Claude Code и API проверяется отдельно.",
  },
  gemini: {
    source: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/",
    fact: "Google объявила Gemini 4 Neon для платных Pro/Ultra в Gemini и Antigravity и для Gemini API.",
    check: "Доступность модели для вашего аккаунта, страны и нужного продукта.",
  },
  cursor: {
    source: "https://grok.com/news/cursor-is-now-grok-build",
    fact: "Cursor переименован в Grok Build; настольное приложение и терминальный интерфейс — отдельные способы работы.",
    check: "Лимиты тарифа и доступ к сторонним моделям; перед запуском агента оцените объём разрешений.",
  },
};

export type TierlistService = Pick<Service, "id" | "slug" | "name" | "domain" | "image"> & {
  category: string;
  review?: Review;
};

export type TierlistTier = { tier: TopPlatformMeta["tier"]; services: TierlistService[] };
export type TierlistLabel = { title: string; detail: string };

export const TIERLIST_LABELS: Record<TierlistTier["tier"], TierlistLabel> = {
  S: { title: "Точка отсчёта", detail: "Первый вариант для сравнения внутри категории." },
  A: { title: "Сильная альтернатива", detail: "Хороший вариант для распространённых задач в категории." },
  B: { title: "Для конкретного сценария", detail: "Стоит сравнить, если нужны именно его функции." },
  C: { title: "Узкая специализация", detail: "Вариант для отдельной задачи, а не выбор по умолчанию." },
  D: { title: "Вне основного списка", detail: "Нишевые варианты: сначала проверьте назначение и условия." },
};

export function buildTierlist(services: Service[]): TierlistTier[] {
  const members = new Map<string, { service: Service; meta: TopPlatformMeta }>();
  for (const service of services) {
    if (service.editorial_status) continue;
    const meta = getTopPlatformMeta(service.domain);
    if (!meta) continue;
    const last = members.get(meta.slug);
    if (!last || (last.service.slug !== meta.slug && service.slug === meta.slug)) {
      members.set(meta.slug, { service, meta });
    }
  }

  return (Object.keys(TIERLIST_LABELS) as TierlistTier["tier"][]).map((tier) => ({
    tier,
    services: [...members.values()]
      .filter(({ meta }) => meta.tier === tier)
      .sort((a, b) => a.meta.order - b.meta.order)
      .map(({ service: { id, slug, name, domain, image }, meta }) => {
        const review = Object.hasOwn(TIERLIST_REVIEWS, slug) ? TIERLIST_REVIEWS[slug] : undefined;
        return { id, slug, name, domain, image, category: review?.category ?? meta.category, review };
      }),
  }));
}
