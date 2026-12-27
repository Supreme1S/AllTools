import type { AiCategoryId } from "./config";

export const AI_SELECTOR_CHECKED = "2026-12-27";
export const AI_TASKS = [
  { id: "text", label: "Тексты", hint: "Письма, черновики, редактура", categories: ["text"] },
  { id: "code", label: "Код", hint: "Репозитории, IDE, отладка", categories: ["code"] },
  { id: "research", label: "Поиск и документы", hint: "Источники, PDF, аналитика", categories: ["chat", "productivity"] },
  { id: "image", label: "Изображения", hint: "Генерация и правки", categories: ["image"] },
  { id: "video", label: "Видео", hint: "Генерация и монтаж", categories: ["video"] },
] as const satisfies readonly { id: string; label: string; hint: string; categories: readonly AiCategoryId[] }[];

export type AiTask = typeof AI_TASKS[number]["id"];
export type AiProfile = {
  slug: string;
  name: string;
  domain: string;
  url: string;
  tasks: AiTask[];
  category?: Exclude<AiCategoryId, "all">;
  summary: string;
  models: string;
  plan: string;
  api: string;
  region: string;
  free: boolean;
  sources: { label: string; href: string }[];
};

export const AI_PROFILES: readonly AiProfile[] = [
  {
    slug: "chatgpt", name: "ChatGPT", domain: "chatgpt.com", url: "https://chatgpt.com/",
    tasks: ["text", "code", "research", "image"], free: true,
    summary: "Один чат для текста, кода, разбора файлов и изображений.",
    models: "GPT‑6.3 Astra для сложных задач, Images 2.6 для изображений. GPT‑Ada — ограниченный доступ для приглашённых партнёров Voyager, не часть Plus.",
    plan: "Free с базовыми лимитами; Plus — $20 в месяц в США, с расширенным доступом к режимам рассуждения, Deep Research и Codex.",
    api: "OpenAI API оплачивается отдельно. Подписка ChatGPT не включает API-кредиты.",
    region: "Проверяйте список стран и фактическую доступность модели в аккаунте.",
    sources: [
      { label: "Модели", href: "https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt" },
      { label: "Images 2.6", href: "https://openai.com/index/introducing-images-2-6/" },
      { label: "Voyager", href: "https://openai.com/index/voyager/" },
      { label: "Plus и API", href: "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus" },
      { label: "Страны", href: "https://help.openai.com/en/articles/7947663-chatgpt-supported-countries" },
    ],
  },
  {
    slug: "gemini", name: "Gemini", domain: "gemini.google.com", url: "https://gemini.google.com/",
    tasks: ["text", "code", "research", "image"], free: true,
    summary: "Чат Google для поиска, работы с файлами и создания изображений.",
    models: "По справке Gemini: базовый доступ — Auto; AI Pro добавляет выбор Neon; Carbon в списке моделей чата Google AI Ultra. Доступ через AI Studio или поиск может отличаться.",
    plan: "Есть бесплатный доступ с лимитами; Google AI Pro — $19,99 в месяц в США. В пакете 5 ТБ и повышенные лимиты продуктов, где они доступны.",
    api: "Gemini API имеет отдельные тарифы и квоты; подписка на приложение не заменяет API-биллинг.",
    region: "Модели, интеграции и отдельные инструменты зависят от страны и типа аккаунта.",
    sources: [
      { label: "Модели", href: "https://support.google.com/gemini/answer/18648722?hl=en-GB-2" },
      { label: "Планы и доступность", href: "https://one.google.com/about/google-ai-plans/" },
      { label: "Gemini API", href: "https://ai.google.dev/gemini-api/docs/pricing" },
    ],
  },
  {
    slug: "claude", name: "Claude", domain: "claude.ai", url: "https://claude.ai/new",
    tasks: ["text", "code", "research"], free: true,
    summary: "Черновики, редактура и длинные документы; Claude Code для репозиториев.",
    models: "Sonnet 5.6 — для повседневных задач, Opus 5.6 — для сложных; доступ зависит от тарифа.",
    plan: "Есть Free. Claude Pro — $20 в месяц в США при помесячной оплате; в Pro входит Claude Code с лимитами.",
    api: "Anthropic API оплачивается отдельно, по использованию.",
    region: "Доступ зависит от страны и плана; см. список Anthropic.",
    sources: [
      { label: "Opus и Sonnet 5.6", href: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6" },
      { label: "Claude Pro", href: "https://support.claude.com/en/articles/8325606-what-is-the-pro-plan" },
      { label: "Страны", href: "https://www.anthropic.com/supported-countries" },
    ],
  },
  {
    slug: "deepseek", name: "DeepSeek", domain: "deepseek.com", url: "https://chat.deepseek.com/",
    tasks: ["text", "code"], free: true,
    summary: "Самостоятельная альтернатива для черновиков, рассуждений и помощи с кодом.",
    models: "Названия и версии в приложении и API могут различаться; актуальные API-модели перечислены в документации.",
    plan: "Веб-чат и приложение доступны бесплатно; доступность и лимиты сервиса могут меняться.",
    api: "У API отдельный баланс и тарифы за токены.",
    region: "Официальная страница приложения не подтверждает доступность во всех странах; проверяйте магазин или веб-чат.",
    sources: [
      { label: "Приложение", href: "https://www.deepseek.com/en/news/deepseek-app/" },
      { label: "Модели и API", href: "https://api-docs.deepseek.com/quick_start/pricing/" },
    ],
  },
  {
    slug: "github-copilot", name: "GitHub Copilot", domain: "github.com", url: "https://github.com/features/copilot",
    tasks: ["code"], free: true,
    summary: "Автодополнение и помощь с кодом прямо в редакторе и на GitHub.",
    models: "Модели и инструменты агента зависят от плана. Для автодополнения и агента могут действовать разные лимиты.",
    plan: "Есть Copilot Free для индивидуальных пользователей; платные планы расширяют лимиты.",
    api: "Кредиты Copilot относятся к функциям Copilot, а не к балансу API сторонних моделей.",
    region: "Проверьте доступность и право на Free в аккаунте GitHub; условия организации могут отличаться.",
    sources: [{ label: "Планы и кредиты", href: "https://docs.github.com/en/copilot/get-started/plans" }],
  },
  {
    slug: "cursor", name: "Grok Build (бывший Cursor)", domain: "cursor.com", url: "https://grok.com/product/build",
    tasks: ["code"], free: true,
    summary: "Среда разработки и агенты для работы над проектом, бывший Cursor.",
    models: "Есть маршрутизация между моделями. Состав и оплата зависят от тарифа и выбранной модели.",
    plan: "Free с ограничениями. Старые тарифы Cursor доступны не всем новым пользователям.",
    api: "Отдельный Grok API и сторонние модели не считаются автоматически включёнными в подписку.",
    region: "Проверяйте доступные планы и модели из своего аккаунта.",
    sources: [
      { label: "Переименование", href: "https://grok.com/news/cursor-is-now-grok-build" },
      { label: "Тарифы", href: "https://grok.com/help/account-and-billing/pricing" },
    ],
  },
  {
    slug: "perplexity", name: "Perplexity", domain: "perplexity.ai", url: "https://www.perplexity.ai/",
    tasks: ["research"], free: true,
    summary: "Поиск по открытому вебу с указанием источников. Удобно начинать с карты ссылок.",
    models: "Сервис использует несколько моделей; выбор и лимиты зависят от плана.",
    plan: "Есть бесплатный Standard; у Pro и Max больше возможностей и выше лимиты.",
    api: "API Platform — отдельный продукт. Лимиты веб-подписки в API не переносятся.",
    region: "Проверяйте местную цену и доступность функций; переходите к оригиналам для важных утверждений.",
    sources: [{ label: "Тарифы и API", href: "https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you" }],
  },
  {
    slug: "notebooklm", name: "NotebookLM / Gemini Notebook", domain: "notebooklm.google.com", url: "https://notebooklm.google.com/", category: "chat",
    tasks: ["research"], free: true,
    summary: "Соберите свои PDF и ссылки в один блокнот, задавайте вопросы по источникам.",
    models: "Инструмент работы с выбранными источниками, а не замена полному веб-поиску.",
    plan: "Есть базовый доступ; Google AI Pro расширяет лимиты Gemini Notebook в поддерживаемых странах.",
    api: "Не переносите лимиты блокнота в расчёты стоимости Gemini API.",
    region: "Могут действовать ограничения по стране, возрасту и типу аккаунта.",
    sources: [
      { label: "Блокноты в Gemini", href: "https://support.google.com/gemini/answer/16972047" },
      { label: "Возможности и планы Google", href: "https://one.google.com/about/google-ai-plans/" },
    ],
  },
  {
    slug: "midjourney", name: "Midjourney", domain: "midjourney.com", url: "https://www.midjourney.com/",
    tasks: ["image", "video"], free: false,
    summary: "Генерация изображений и короткая анимация; полезен для поиска визуального стиля.",
    models: "Названия и режимы меняются; сравнивайте по примерам и объёму Fast-времени.",
    plan: "Платные планы Basic, Standard, Pro и Mega. Stealth доступен на Pro и Mega, с условиями использования.",
    api: "Не считайте, что веб-подписка даёт публичный API.",
    region: "Проверьте возможность оплаты и условия конкретного плана перед подпиской.",
    sources: [{ label: "Официальные тарифы", href: "https://www.midjourney.com/pricing" }],
  },
  {
    slug: "google-flow", name: "Google Flow", domain: "flow.google", url: "https://labs.google/fx/tools/flow", category: "video",
    tasks: ["video"], free: true,
    summary: "Генерация клипов и сборка сцен с визуальными референсами.",
    models: "Veo и Gemini Omni Flash: точный набор моделей и расход кредитов смотрите в Flow.",
    plan: "Без подписки — 50 кредитов Flow в день в поддерживаемых регионах. В Google AI Plus, Pro и Ultra лимит на месяц выше. Расход зависит от выбранного режима.",
    api: "AI-кредиты Flow не являются оплатой API Google Cloud или Gemini API.",
    region: "Flow доступен пользователям 18+ не во всех странах Google AI Pro. Сверьте список перед покупкой.",
    sources: [
      { label: "Доступ и лимиты", href: "https://support.google.com/flow/answer/16353333" },
      { label: "Поддерживаемые страны", href: "https://support.google.com/flow/answer/16353544" },
    ],
  },
  {
    slug: "runway", name: "Runway", domain: "runwayml.com", url: "https://runwayml.com/",
    tasks: ["video", "image"], free: true,
    summary: "Генерация и редактирование клипов; удобно сравнивать движения по одному референсу.",
    models: "Gen‑4.5 входит в Standard и выше; доступ к другим моделям смотрите в списке плана.",
    plan: "У Free разовые кредиты и водяной знак на видео. Платные планы дают ежемесячный пакет кредитов.",
    api: "API-кредиты рассчитываются отдельно от веб-подписки.",
    region: "Проверьте доступность аккаунта, моделей и способов оплаты перед подпиской.",
    sources: [
      { label: "Тарифы", href: "https://app.runwayml.com/pricing" },
      { label: "Gen‑4.5", href: "https://help.runwayml.com/hc/en-us/articles/46974685288467-Creating-with-Gen-4-5" },
      { label: "API", href: "https://docs.dev.runwayml.com/guides/pricing/" },
    ],
  },
];
