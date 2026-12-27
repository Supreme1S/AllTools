"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NewsItem } from "@/lib/news";

interface NewsResponse {
  items: NewsItem[];
  sources: { id: string; title: string }[];
  updatedAt: string;
}

type Status = "loading" | "ready" | "error";

/** «12 минут назад» — без библиотек, лента живёт часами, точность до дня достаточна. */
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff) || diff < 0) return "только что";

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} мин назад`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "вчера";
  if (days < 7) return `${days} дн назад`;

  return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

export function CryptoNews() {
  const [data, setData] = useState<NewsResponse | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [source, setSource] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/news", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: NewsResponse) => {
        setData(json);
        setStatus(json.items.length > 0 ? "ready" : "error");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      });

    return () => controller.abort();
  }, [reloadKey]);

  const visible = useMemo(
    () => (source ? (data?.items ?? []).filter((i) => i.sourceId === source) : (data?.items ?? [])),
    [data, source],
  );

  /** Показываем только те источники, которые реально что-то прислали. */
  const activeSources = useMemo(() => {
    const present = new Set((data?.items ?? []).map((i) => i.sourceId));
    return (data?.sources ?? []).filter((s) => present.has(s.id));
  }, [data]);

  return (
    <section className="more-section">
      <div className="more-section-head">
        <h2 className="more-section-title">Новости</h2>
        <p className="more-section-desc">
          Лента русскоязычных изданий. Ссылки открывают статьи на сайтах редакций.
        </p>
      </div>

      {status === "error" && (
        <div className="news-empty" role="status">
          <p>Ленту не удалось загрузить — источники не ответили.</p>
          <button type="button" className="battle-restart" onClick={() => { setStatus("loading"); setReloadKey((k) => k + 1); }}>
            <RefreshCw size={15} strokeWidth={2.2} />
            Попробовать снова
          </button>
        </div>
      )}

      {status === "loading" && (
        <ul className="news-list" aria-label="Загрузка новостей" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="news-card news-card-skeleton" aria-hidden>
              <div className="news-skeleton-line news-skeleton-meta" />
              <div className="news-skeleton-line news-skeleton-title" />
              <div className="news-skeleton-line news-skeleton-text" />
            </li>
          ))}
        </ul>
      )}

      {status === "ready" && (
        <>
          {activeSources.length > 1 && (
            <div className="tab-bar news-tabs" role="group" aria-label="Источники новостей">
              <button type="button" aria-pressed={!source} className={cn("tab", !source && "tab-active")} onClick={() => setSource(null)}>
                Все ({data?.items.length ?? 0})
              </button>
              {activeSources.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={source === s.id}
                  className={cn("tab", source === s.id && "tab-active")}
                  onClick={() => setSource(source === s.id ? null : s.id)}
                >
                  {s.title}
                </button>
              ))}
            </div>
          )}

          <ul className="news-list">
            {visible.map((item) => (
              <li key={item.id}>
                <a
                  className="news-card"
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  {item.image && (
                    <span className="news-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </span>
                  )}
                  <span className="news-body">
                    <span className="news-meta">
                      <span className="news-source">{item.sourceTitle}</span>
                      <span className="news-dot" aria-hidden>
                        ·
                      </span>
                      <span className="news-time">{timeAgo(item.publishedAt)}</span>
                    </span>
                    <span className="news-title">{item.title}</span>
                    {item.summary && <span className="news-summary">{item.summary}</span>}
                  </span>
                  <ArrowUpRight size={18} className="news-arrow" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
