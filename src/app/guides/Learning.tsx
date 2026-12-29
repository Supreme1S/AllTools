"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import { updateView, useDirectoryView } from "@/hooks/useDirectoryView";
import type { Guide } from "@/types";
import type { TrainingResource } from "@/lib/training-resources";
import styles from "./learning.module.css";

const tracks = {
  crypto: [
    [
      "Основы криптовалют",
      "Разбери одну транзакцию в обозревателе. Найди отправителя, получателя, сеть и комиссию. Объясни, кто подтверждает перевод.",
      "/tools?q=etherscan",
      "Обозреватель",
    ],
    [
      "Биржи и регистрация",
      "Сравни две биржи. Выпиши, где хранятся средства, какие есть ограничения и что потребуется для вывода.",
      "/guides/cex-vs-dex",
      "CEX и DEX",
    ],
    [
      "Кошельки",
      "Выбери два кошелька для одной сети и сравни, как в них устроено восстановление доступа.",
      "/tools?q=кошелёк",
      "Кошельки",
    ],
    [
      "Безопасность",
      "Составь чек-лист проверки адреса сайта и разрешений перед подключением кошелька. Используй учебный пример без реальных ключей.",
      "/guides/koshelki-bezopasnost",
      "Защита кошелька",
    ],
    [
      "Сети и переводы",
      "Найди один актив в двух сетях. Сверь обозначения сетей и адреса контрактов по документации проекта.",
      "/tools?q=аналитика",
      "Сервисы аналитики",
    ],
    [
      "DEX и мосты",
      "Нарисуй маршрут обмена между двумя сетями. Отметь, где меняется токен, где сеть и на каком шаге взимается комиссия.",
      "/guides/kripto-mosty-gid",
      "Как работают мосты",
    ],
    [
      "DeFi",
      "Сравни пул ликвидности и кредитный протокол. Для каждого назови источник дохода и сценарий потерь.",
      "/guides/taktiki-defi-2026",
      "Механика DeFi",
    ],
    [
      "Аналитика",
      "Сопоставь капитализацию и объём торгов одного токена. Запиши, чего нельзя узнать только из этих двух чисел.",
      "/guides/kak-otsenit-token",
      "Разбор токена",
    ],
    [
      "Ретродропы",
      "Разбери прошедшую раздачу по объявлению проекта. Раздели опубликованные условия и предположения участников.",
      "/tools?q=airdrop",
      "Поиск в каталоге",
    ],
    [
      "Продвинутые инструменты",
      "Собери в избранном набор из обозревателя, кошелька и аналитического сервиса. Проверь один и тот же публичный адрес в двух источниках.",
      "/tools",
      "Каталог",
    ],
  ],
  ai: [
    [
      "Основы ИИ",
      "Попроси модель пересказать короткий текст. Отметь пропуски и утверждения, которых не было в оригинале.",
      "/guides/ai-instrumenty-gid",
      "Выбор ИИ",
    ],
    [
      "Выбор модели",
      "Дай двум моделям одну задачу. Сравни точность, ограничения и время на исправления.",
      "/guides/chatgpt-plus-vs-google-ai-pro",
      "Сравнение моделей",
    ],
    [
      "Запросы",
      "Добавь к исходному запросу контекст, формат ответа и пример. Сравни обе версии по одному критерию.",
      "/ai?task=text",
      "Текстовые модели",
    ],
    [
      "Изображения",
      "Опиши объект, свет и композицию. Получи два варианта, поменяв только направление света.",
      "/ai?task=image",
      "Генерация изображений",
    ],
    [
      "Видео и музыка",
      "Разложи идею короткого ролика на три плана. Опиши движение камеры, длительность и звуки для каждого.",
      "/ai?task=video",
      "Видео",
      "/ai?task=audio",
      "Звук",
    ],
    [
      "Программирование",
      "Попроси написать функцию сортировки списка. Проверь пустой список, повторы и обратный порядок.",
      "/ai?task=code",
      "Модели для кода",
    ],
    [
      "Создание сайта",
      "Спроектируй страницу одного продукта. Проверь, понятно ли на экране телефона, что делает главная кнопка.",
      "/ai?task=code",
      "Разработка",
    ],
    [
      "Автоматизация",
      "Выбери повторяющуюся задачу и опиши входные данные, результат и обработку ошибки. Испытай на трёх примерах.",
      "/ai?task=productivity",
      "Автоматизация",
    ],
    [
      "ИИ-агенты",
      "Раздели исследование на поиск, проверку и вывод. Определи, перед какими действиями нужно одобрение человека.",
      "/ai?task=research",
      "Исследования",
    ],
    [
      "Запуск продукта",
      "Дай прототип другому человеку без инструкции. Запиши, где он остановился, исправь один недостаток и повтори тест.",
      "/ai",
      "Инструменты ИИ",
    ],
  ],
};
const key = "alltools:learn:v1";
let temporary: string | null = null;
function read() {
  try {
    return temporary ?? localStorage.getItem(key) ?? "[]";
  } catch {
    return temporary ?? "[]";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener(key, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(key, fn);
  };
}
function values(raw: string): string[] {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function toggle(id: string) {
  const set = new Set(values(read()));
  if (set.has(id)) set.delete(id);
  else set.add(id);
  const raw = JSON.stringify([...set]);
  try {
    localStorage.setItem(key, raw);
    temporary = null;
  } catch {
    temporary = raw;
  }
  window.dispatchEvent(new Event(key));
}
function useList() {
  return values(useSyncExternalStore(subscribe, read, () => "[]"));
}
export function Save({ id, title }: { id: string; title: string }) {
  const saved = useList().includes(id);
  return (
    <button
      type="button"
      className={styles.save}
      aria-pressed={saved}
      aria-label={(saved ? "Убрать из сохранённых: " : "Сохранить: ") + title}
      onClick={() => toggle(id)}
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Learning({
  guides,
  resources,
}: {
  guides: Guide[];
  resources: TrainingResource[];
}) {
  const params = useDirectoryView(),
    saved = useList();
  const mode = params.get("view"),
    track = params.get("path") === "ai" ? "ai" : "crypto";
  const steps = tracks[track];
  const done = (i: number) => saved.includes(track + i);
  const count = steps.filter((_, i) => done(i)).length;
  const first = steps.findIndex((_, i) => !done(i));
  const links = [
    ...guides.map((g) => [g.slug, g.title, "/guides/" + g.slug]),
    ...resources.map((r) => [r.id, r.title, r.url]),
  ].filter(([id]) => saved.includes(id));
  return (
    <>
      <div className="tab-bar" aria-label="Режим обучения">
        {[
          ["all", "Все гайды"],
          ["path", "Путь обучения"],
          ["saved", "Сохранённые"],
        ].map(([id, title]) => (
          <button
            key={id}
            type="button"
            className={"tab " + ((mode ?? "all") === id ? "tab-active" : "")}
            aria-pressed={(mode ?? "all") === id}
            onClick={() => updateView({ view: id === "all" ? null : id })}
          >
            {title}
          </button>
        ))}
      </div>
      {temporary !== null && (
        <p role="status">
          Хранилище недоступно. Прогресс сохранится только до перезагрузки.
        </p>
      )}
      {mode === "saved" && (
        <section className={styles.list}>
          {!links.length && (
            <p>
              Нажми на закладку в разделе «Все гайды», чтобы вернуться к
              материалу здесь.
            </p>
          )}
          {links.map(([id, title, url]) => (
            <div key={id}>
              <a href={url}>{title}</a>
              <Save id={id} title={title} />
            </div>
          ))}
        </section>
      )}
      {mode === "path" && (
        <section className={styles.path}>
          <div className="tab-bar">
            {["crypto", "ai"].map((id) => (
              <button
                type="button"
                key={id}
                aria-pressed={track === id}
                className={"tab " + (id === track ? "tab-active" : "")}
                onClick={() => updateView({ path: id })}
              >
                {id === "ai" ? "Искусственный интеллект" : "Криптовалюты"}
              </button>
            ))}
          </div>
          <div className={styles.summary}>
            <strong>
              {count} из {steps.length} пройдено
            </strong>
            <progress
              value={count}
              max={steps.length}
              aria-label="Прогресс обучения"
            />
            {first >= 0 && (
              <button
                className="tab"
                onClick={() =>
                  document.getElementById("step-" + first)?.focus()
                }
              >
                {count ? "Продолжить" : "Начать"}
              </button>
            )}
          </div>
          <ol key={track}>
            {steps.map(([title, task, href, label, extra, extraLabel], i) => (
              <li key={title} data-done={done(i)}>
                <span>
                  {done(i) ? (
                    <Check size={18} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <article id={"step-" + i} tabIndex={-1}>
                  <h2>{title}</h2>
                  <p>{task}</p>
                  <div>
                    <Link href={href}>{label} ↗</Link>
                    {extra && <Link href={extra}>{extraLabel} ↗</Link>}
                    <button
                      type="button"
                      className={"tab " + (done(i) ? "tab-active" : "")}
                      aria-pressed={done(i)}
                      onClick={() => toggle(track + i)}
                    >
                      {done(i) ? "Пройдено" : "Отметить пройденным"}
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
