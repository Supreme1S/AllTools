import { SHORTCUT_RESULTS, type QuizAnswers, type QuizResult } from "./config";

type Pick = [name: string, slug: string, domain: string, why: string];
const chat: Pick = ["ChatGPT", "chatgpt", "chatgpt.com", "Текст, поиск и анализ файлов. Можно начать на бесплатном тарифе."];
const claude: Pick = ["Claude", "claude", "claude.ai", "Для черновиков, документов и работы с кодом. У бесплатного чата есть лимиты."];
const gemini: Pick = ["Gemini", "gemini", "gemini.google.com", "Для поиска, анализа источников и работы с документами Google."];
const plus: Pick = ["ChatGPT Plus", "chatgpt", "chatgpt.com", "Расширенные лимиты и инструменты для работы с текстом и файлами. $20 в месяц в США."];
const claudeCode: Pick = ["Claude Pro", "claude", "claude.ai", "Включает Claude Code для работы с репозиторием. $20 в месяц в США."];
const copilot: Pick = ["GitHub Copilot", "github-copilot", "github.com", "Подсказки в редакторе и помощь с кодом. Есть бесплатный тариф с лимитами."];
const flow: Pick = ["Google Flow", "google-flow", "labs.google/fx/tools/flow", "Генерация видеосцен. Возможность бесплатного старта и лимиты зависят от страны и аккаунта."];
const videoEdit: Pick = ["DaVinci Resolve", "davinci-resolve", "www.blackmagicdesign.com/products/davinciresolve", "Монтаж, цвет и звук. Есть бесплатная редакция; часть функций требует Studio."];
const whisper: Pick = ["Whisper", "whisper", "github.com/openai/whisper", "Локальное распознавание речи с открытым кодом. Для работы нужна установка."];
const image: Pick = ["ChatGPT", "chatgpt", "chatgpt.com", "Генерация и правки изображений по описанию; на бесплатном тарифе лимиты ниже."];
const audio: Pick = ["ElevenLabs", "eleven", "elevenlabs.io", "Озвучка и дубляж. Проверьте лимиты и лицензию, если результат нужен для публикации."];
const music: Pick = ["Suno", "suno-ai", "suno.com", "Черновики песен по описанию. Перед публикацией проверьте лицензию своего тарифа."];
const doc: Pick = ["Gemini Notebook", "gemini-notebook", "notebooklm.google.com", "Вопросы к своим источникам и краткие выжимки. Сверяйте ссылки с оригиналами."];
const avatar: Pick = ["HeyGen", "heygen", "heygen.com", "Видео с аватарами. Перед оплатой сравните лимит экспорта и наличие водяного знака."];

export function editorialQuizResults({ task, q2, budget }: QuizAnswers): QuizResult[] {
  if (task === "chat") return SHORTCUT_RESULTS;
  const paid = budget !== "free";
  let picks: Pick[];
  switch (task) {
    case "code": picks = paid ? [claudeCode, plus, copilot] : q2 === "learn" ? [chat, copilot, claude] : [copilot, claude, chat]; break;
    case "research": picks = q2 === "science" ? [doc, gemini, paid ? plus : chat] : q2 === "factcheck" ? [gemini, doc, paid ? plus : chat] : [paid ? plus : chat, gemini, doc]; break;
    case "video": picks = q2 === "montage" ? [videoEdit, flow] : q2 === "avatar" ? [avatar, videoEdit] : [flow, videoEdit]; break;
    case "audio": picks = q2 === "transcribe" ? [whisper, audio] : q2 === "music" ? [music] : [audio, whisper]; break;
    case "image": picks = [paid ? [plus[0], plus[1], plus[2], "Больше возможностей генерации изображений в ChatGPT. $20 в месяц в США."] : image, gemini]; break;
    case "productivity": picks = q2 === "presentation" ? [gemini, paid ? plus : chat] : [paid ? plus : chat, claude, doc]; break;
    default: picks = [paid ? plus : chat, claude, gemini];
  }
  return picks.map(([name, slug, domain, why]) => ({ name, slug, domain, why }));
}
