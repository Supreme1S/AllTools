import { TIER_EDGE_REASONS } from "./tierlist-edge-reasons";
import { CATEGORY_KEYS as C } from "./category-labels";
import { getTopPlatformMeta, type TopPlatformMeta } from "./top-platforms";
import type { Service } from "@/types";

export const TIERLIST_REVIEW_DATE = "2026-12-27";

export type TierCode = TopPlatformMeta["tier"];
export type TierReview = {
  source?: `https://${string}`;
  exclude?: boolean;
  name?: string;
  fact: string;
  check: string;
  category?: string;
  tier?: TierCode;
  reason?: string;
  rationale?: string;
  scenario?: string;
};

type Placement = {
  tier: TierCode;
  rationale: string;
  scenario?: string;
};

// Public documentation verifies product features, not a platform's safety or tier.
export const TIERLIST_REVIEWS: Record<string, TierReview> = {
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
  review: TierReview;
  rationale?: string;
};

export type TierlistTier = { tier: TierCode; services: TierlistService[] };
export type TierlistLabel = { title: string; detail: string };

const TIER_ORDER: readonly TierCode[] = ["S", "A", "B", "C", "D"];

export const TIERLIST_LABELS: Record<TierCode, TierlistLabel> = {
  S: { title: "Точка отсчёта", detail: "С чего начать сравнение в типовой задаче." },
  A: { title: "Сильный выбор", detail: "Подходит, если важна именно эта возможность." },
  B: { title: "Для отдельной задачи", detail: "Полезен в конкретном сценарии." },
  C: { title: "Узкая специализация", detail: "Подходит при более строгих условиях." },
  D: { title: "Не для большинства задач", detail: "Здесь важнее понять ограничения, чем смотреть на букву." },
};

export const TIERLIST_CATEGORY_CRITERIA: Readonly<Record<string, string>> = {
  [C.CEX]: "Сравниваем наличие нужных рынков, условия ввода и вывода, комиссии и ограничения по стране.",
  [C.DEX]: "Спот, агрегаторы и фьючерсы решают разные задачи. Сравниваем маршрут, ликвидность и полную стоимость сделки в своём рынке.",
  [C.DEFI]: "Смотрим на задачу протокола, состав залога, комиссии и возможность выйти из позиции. Ставка сама по себе место не определяет.",
  [C.WALLETS]: "Не сравниваем мобильный кошелёк с устройством для холодного хранения напрямую. Важны сети, проверка подписей и восстановление доступа.",
  [C.TOOLS]: "Сравниваем пригодность для задачи, условия тарифа, экспорт данных и поддержку.",
  [C.ANALYTICS]: "Смотрим на покрытие данных, способ их расчёта, частоту обновления и возможность перепроверить результат.",
  [C.SERVICES]: "Для конкретной задачи важны проверяемый результат, поддерживаемые сети и условия использования.",
  [C.AI]: "Сравниваем инструменты одного назначения: чат, код, поиск и медиа. Учитываем тариф, доступ к модели и способ запуска.",
  [C.WEB3]: "Смотрим на назначение, поддерживаемые сети, ограничения и способ выхода. Тир не заменяет проверку рисков моста или сети.",
};

// Local card placement has priority over inherited tiers; all other explicit placements
// are supplied by the category review. New placements need a reader-facing reason.
export const TIERLIST_PLACEMENTS: Readonly<Record<string, Placement>> = {
  pendle: {
    tier: "A",
    scenario: "Управление доходностью в DeFi",
    rationale: "Подходит тем, кто хочет отдельно управлять будущим доходом. Для простого размещения средств придётся дополнительно разбираться в сроках и ликвидности PT и YT.",
  },
  keplr: {
    tier: "B",
    scenario: "Переводы между сетями по IBC",
    rationale: "Полезен опытным пользователям IBC, которым нужен ручной выбор канала. При обычном переводе внутри одной сети это преимущество не пригодится.",
  },
  onekey: {
    tier: "B",
    scenario: "Аппаратное хранение",
    rationale: "Хороший вариант для редких подписей, если ищете устройство без аккумулятора. При выборе между версиями Pure важно не перепутать прошивки.",
  },
  metamask: {
    tier: "A",
    scenario: "Подключение к dApps и работа с несколькими сетями",
    rationale: "Сильный вариант для регулярной работы с dApps. Не заменяет аппаратное хранение или командное управление.",
  },
  ledger: {
    tier: "S",
    scenario: "Аппаратное хранение",
    rationale: "Точка отсчёта, если нужны отдельное устройство для подписи и проверка операции на его экране.",
  },
  trezor: {
    tier: "S",
    scenario: "Аппаратное хранение",
    rationale: "Второй вариант для сравнения аппаратных кошельков: смотрите на восстановление и поддержку активов у выбранной модели.",
  },
  "trust-wallet": {
    tier: "S",
    scenario: "Мобильный мультичейн",
    rationale: "Точка отсчёта для работы с несколькими сетями с телефона. Для хранения с отдельным устройством сравнивайте аппаратные кошельки.",
  },
  phantom: {
    tier: "A",
    scenario: "Solana и поддерживаемые сети",
    rationale: "Сравнивайте для Solana-сценариев и подходящих сетей; поддержка сетей в приложении и интеграциях различается.",
  },
  rabby: {
    tier: "A",
    scenario: "Работа с EVM-приложениями",
    rationale: "Сильный вариант для EVM-задач, но не универсальная замена кошельку для всех сетей.",
  },
  safe: {
    tier: "A",
    scenario: "Командное управление активами",
    rationale: "Вариант для распределения прав между подписантами; для одиночного мобильного кошелька обычно избыточен.",
  },
  "stable-diffusion": {
    tier: "A",
    scenario: "Локальная генерация изображений",
    rationale: "Подходит, когда важны локальный запуск и контроль рабочего процесса. Это не готовый браузерный редактор.",
  },
};

const TIERLIST_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  metamask: "MetaMask",
  pro: "edgeX",
  argent: "Ready (бывший Argent)",
};

function own<T>(record: Readonly<Record<string, T>>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function resolvePlacement(slug: string, meta: TopPlatformMeta, review: TierReview) {
  const local = own(TIERLIST_PLACEMENTS, slug);
  const reviewReason = review.rationale || review.reason;
  return {
    tier: local?.tier ?? (reviewReason ? review.tier : undefined) ?? meta.tier,
    rationale: local?.rationale ?? reviewReason ?? own(TIER_EDGE_REASONS, slug),
    scenario: local?.scenario ?? review.scenario,
  };
}

export function buildTierlist(
  services: Service[],
  additionalReviews: Readonly<Record<string, TierReview>> = {},
): TierlistTier[] {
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

  const tiers = new Map<TierCode, TierlistService[]>(TIER_ORDER.map((tier) => [tier, []]));
  for (const { service: { id, slug, name, domain, image, short_description }, meta } of members.values()) {
    const review = own(additionalReviews, slug) ?? own(TIERLIST_REVIEWS, slug) ?? { fact: short_description, check: "" };
    if (review.exclude) continue;
    const placement = resolvePlacement(slug, meta, review);
    tiers.get(placement.tier)!.push({
      id, slug, name: review.name || own(TIERLIST_DISPLAY_NAMES, slug) || name, domain, image,
      category: review.category ?? meta.category,
      review: { ...review, scenario: placement.scenario },
      rationale: placement.rationale,
    });
  }

  // There is no numerical ranking within a tier.
  return TIER_ORDER.map((tier) => ({
    tier,
    services: tiers.get(tier)!.sort((a, b) => a.name.localeCompare(b.name, "ru")),
  }));
}
