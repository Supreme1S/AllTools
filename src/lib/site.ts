/**
 * Канонический адрес сайта.
 *
 * Нужен для metadataBase (абсолютные ссылки в OG-превью) и sitemap.
 * На проде Vercel подставляет VERCEL_PROJECT_PRODUCTION_URL, локально —
 * падаем на localhost, чтобы дев-сборка не ссылалась на прод.
 */
export const SITE_URL = (() => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  if (process.env.NODE_ENV === "production") return "https://alltools.tools";

  return "http://localhost:3338";
})();
