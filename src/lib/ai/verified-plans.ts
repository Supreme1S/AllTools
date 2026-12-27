import type { PlatformContent } from "@/lib/catalog/content/types";

export const AI_PLANS_CHECKED = "27 декабря 2026 года";
export const AI_COMPARISON_PATH = "/guides/chatgpt-plus-vs-google-ai-pro";

const openAI = {
  source: "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus",
  tiers: [
    { name: "Free", price: "Бесплатно", features: ["Текст, поиск и работа с файлами с базовыми лимитами"] },
    { name: "Plus", price: "$20/мес в США", features: ["Больше запросов и загрузок", "Расширенные режимы рассуждения, Deep Research и Codex"] },
  ],
  content: {
    short: "ИИ-помощник OpenAI: текст, код, поиск и анализ файлов.",
    long: "ChatGPT помогает писать и проверять код, анализировать файлы, искать информацию и создавать изображения. У бесплатного тарифа ниже лимиты. Plus даёт расширенный доступ к режимам рассуждения, Deep Research и Codex.",
    tagline: "Для работы с кодом и файлами в одном чате.",
    highlight: "Plus стоит $20 в месяц в США. Подписка ChatGPT не включает оплату API. Видеогенератор Sora больше не доступен.",
    tips: ["Для проверки таблицы попросите показать формулы и исходные строки. Для кода попросите тесты и проверьте их запуск."],
    warnings: ["Лимиты зависят от инструмента и нагрузки. Проверяйте выводы по исходным данным."],
  } satisfies PlatformContent,
};

const plans = {
  chatgpt: openAI,
  openai: openAI,
  gemini: {
    source: "https://one.google.com/intl/en_us/about/google-ai-plans/",
    tiers: [
      { name: "Без подписки", price: "Бесплатно", features: ["Чат Gemini и часть инструментов с базовыми лимитами"] },
      { name: "Google AI Pro", price: "$19,99/мес в США", features: ["Более высокие лимиты Gemini", "Gemini Notebook и Flow с расширенным доступом", "5 ТБ для Google Drive, Gmail и Google Фото"] },
    ],
    content: {
      short: "ИИ-помощник Google для поиска, документов и работы с источниками.",
      long: "Gemini помогает искать и анализировать информацию. Google AI Pro расширяет лимиты Gemini и даёт доступ к дополнительным возможностям Gemini Notebook и Flow.",
      tagline: "Для заметок, подборок источников и пробных видеороликов.",
      highlight: "Google AI Pro стоит $19,99 в месяц в США. В пакет входит 5 ТБ хранилища. Доступность видеогенерации и отдельных функций зависит от страны и аккаунта.",
      tips: ["Для сравнения документов начните с одной папки источников и перепроверьте цитаты в оригиналах."],
      warnings: ["Лимит токенов не гарантирует, что модель заметит каждую деталь. Видео расходует кредиты."],
    } satisfies PlatformContent,
  },
  claude: {
    source: "https://support.claude.com/en/articles/8325606-what-is-the-pro-plan",
    tiers: [
      { name: "Free", price: "Бесплатно", features: ["Чат Claude с базовыми лимитами"] },
      { name: "Pro", price: "$20/мес в США", features: ["Больше использования, чем на Free", "Claude Code и работа с проектами"] },
    ],
    content: {
      short: "ИИ-помощник Anthropic для текста, работы с документами и программирования.",
      long: "Claude помогает разбирать документы и готовить черновики. Claude Code предназначен для работы с репозиториями: изменения, команды и проверка тестами.",
      tagline: "Для работы с документами и кодом.",
      highlight: "Claude Pro стоит $20 в месяц в США при помесячной оплате и включает Claude Code. Доступ к API оплачивается отдельно.",
      tips: ["Для работы с репозиторием задайте критерии готовности и попросите выполнить тесты."],
      warnings: ["У Pro есть лимиты использования. Реальный объём работы зависит от модели, размера контекста и задач."],
    } satisfies PlatformContent,
  },
};

export function getVerifiedAiPlan(slug: string) {
  return plans[slug as keyof typeof plans] ?? null;
}
