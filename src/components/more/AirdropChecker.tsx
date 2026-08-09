"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Search, Copy, Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WalletReport } from "@/lib/airdrops/check";

const DEMO_WALLETS = [
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B",
];

type Step = "input" | "loading" | "total" | "stats" | "top" | "held" | "missed" | "method" | "share";

const STEP_ORDER: Step[] = ["total", "stats", "top", "held", "missed", "method", "share"];
const STEP_LABELS = ["Сумма", "Итоги", "Лучшее", "Судьба", "Мимо", "Как считаем", "Поделиться"];

const LOADING_PHRASES = [
  "Читаем историю переводов…",
  "Ищем приходы токенов раздач…",
  "Сверяем даты с датами дропов…",
  "Проверяем, лежат ли токены сейчас…",
  "Считаем стоимость по историческим пикам…",
  "Собираем отчёт…",
];

function formatDollar(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

function formatAmount(n: number): string {
  if (n >= 1000) return n.toLocaleString("ru-RU", { maximumFractionDigits: 0 });
  if (n >= 1) return n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  return n.toLocaleString("ru-RU", { maximumFractionDigits: 6 });
}

function shortAddress(value: string): string {
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

function getBadge(total: number) {
  if (total >= 50000) return { label: "🏆 Легенда", className: "drop-badge-legendary" };
  if (total >= 10000) return { label: "⭐ Золото", className: "drop-badge-gold" };
  if (total >= 1000) return { label: "🔹 Серебро", className: "drop-badge-silver" };
  if (total > 0) return { label: "🔸 Бронза", className: "drop-badge-bronze" };
  return { label: "🫥 Пусто", className: "drop-badge-bronze" };
}

export function AirdropChecker() {
  const [input, setInput] = useState("");
  const [report, setReport] = useState<WalletReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("input");
  const [copied, setCopied] = useState(false);
  const [phrase, setPhrase] = useState(0);
  const [counter, setCounter] = useState(0);
  const animRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (step !== "loading") return;
    const id = setInterval(() => setPhrase((p) => (p + 1) % LOADING_PHRASES.length), 1600);
    return () => clearInterval(id);
  }, [step]);

  useEffect(() => () => {
    if (animRef.current !== undefined) cancelAnimationFrame(animRef.current);
  }, []);

  /** Счётчик суммы: цифры набегают, а не появляются готовыми. */
  const runCounter = useCallback((target: number) => {
    if (animRef.current !== undefined) cancelAnimationFrame(animRef.current);

    // В фоновой вкладке requestAnimationFrame не вызывается, а при отключённой
    // анимации крутить цифры незачем — в обоих случаях сразу ставим итог,
    // иначе на экране навсегда останется $0.
    const skipAnimation =
      typeof document !== "undefined" &&
      (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (skipAnimation) {
      setCounter(target);
      return;
    }

    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - started) / 1400, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounter(Math.round(target * eased));
      if (progress < 1) animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  const check = useCallback(
    async (raw?: string) => {
      const address = (raw ?? input).trim();
      if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
        setError("Нужен EVM-адрес: 0x и 40 символов");
        return;
      }

      setError(null);
      setReport(null);
      setPhrase(0);
      setStep("loading");

      try {
        const response = await fetch(`/api/airdrops/check?address=${address}`);
        const data: unknown = await response.json();
        if (!response.ok) {
          const message = (data as { error?: string }).error;
          throw new Error(message ?? "Не получилось проверить адрес");
        }
        const result = data as WalletReport;
        setReport(result);
        setStep("total");
        runCounter(result.totalValueAtHigh);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Не получилось проверить адрес");
        setStep("input");
      }
    },
    [input, runCounter],
  );

  const goToStep = (next: Step) => {
    setStep(next);
    if (next === "total" && report) runCounter(report.totalValueAtHigh);
  };

  const goNext = () => {
    const index = STEP_ORDER.indexOf(step);
    if (index >= 0 && index < STEP_ORDER.length - 1) goToStep(STEP_ORDER[index + 1]!);
  };

  const copyShare = () => {
    if (!report) return;
    const badge = getBadge(report.totalValueAtHigh);
    const text =
      `${badge.label} — аирдропы кошелька ${shortAddress(report.wallet)}\n` +
      `${formatDollar(report.totalValueAtHigh)} по историческим пикам\n` +
      `${report.hits.length} раздач из ${report.checked} проверенных\n\n` +
      `Проверить свой: alltools.tools/more`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const held = report?.hits.filter((h) => h.stillHolding) ?? [];
  const earliest = report?.hits.reduce(
    (min, h) => (min && min.receivedAt <= h.receivedAt ? min : h),
    undefined as (typeof report.hits)[number] | undefined,
  );

  return (
    <section className="more-section">
      <div className="more-section-head">
        <h2 className="more-section-title">Чекер аирдропов</h2>
        <p className="more-section-desc">
          История раздач по EVM-кошельку: что приходило, когда и сколько это стоило на пике
        </p>
      </div>

      {step === "input" && (
        <div className="drop-check-inputs">
          <div className="drop-wallet-input">
            <Search size={18} className="drop-input-icon" />
            <input
              type="text"
              className="drop-input"
              placeholder="0x…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check()}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
          <button type="button" className="more-cta-btn" onClick={() => check()}>
            Проверить
          </button>
          {error && <p className="drop-error">{error}</p>}
          <div className="drop-demo-wallets">
            <span className="drop-demo-label">Примеры:</span>
            {DEMO_WALLETS.map((w) => (
              <button
                key={w}
                type="button"
                className="drop-demo-chip"
                onClick={() => {
                  setInput(w);
                  void check(w);
                }}
              >
                {shortAddress(w)}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "loading" && (
        <div className="drop-results drop-loading">
          <div className="drop-slide">
            <div className="quiz-ai-loading-ring">
              <div />
              <div />
            </div>
            <p className="drop-loading-text">{LOADING_PHRASES[phrase]}</p>
          </div>
        </div>
      )}

      {report && step !== "input" && step !== "loading" && (
        <div className="drop-results">
          {step === "total" && (
            <div className="drop-slide drop-slide-hero">
              <div className={cn("drop-badge-reveal", getBadge(report.totalValueAtHigh).className)}>
                {getBadge(report.totalValueAtHigh).label}
              </div>
              <span className="drop-total-value">{formatDollar(counter)}</span>
              <span className="drop-total-label">
                стоили полученные раздачи на исторических пиках цены
              </span>
              <span className="drop-wallet-addr">{shortAddress(report.wallet)}</span>
            </div>
          )}

          {step === "stats" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">📊</span>
              <h3 className="drop-slide-title">
                {report.checked === 0
                  ? "Проверить не по чему"
                  : `${report.hits.length} из ${report.checked} проверенных раздач`}
              </h3>
              {report.checked === 0 && (
                <p className="drop-missed-note">
                  По этому адресу не нашлось ни одного перевода токенов — либо кошелёк пуст,
                  либо источники данных сейчас недоступны
                </p>
              )}
              <div className="drop-stats-grid">
                <div className="drop-stat-card">
                  <span className="drop-stat-card-value">{report.hits.length}</span>
                  <span className="drop-stat-card-label">Получено</span>
                </div>
                <div className="drop-stat-card">
                  <span className="drop-stat-card-value">{report.chains.length}</span>
                  <span className="drop-stat-card-label">Сетей</span>
                </div>
                <div className="drop-stat-card">
                  <span className="drop-stat-card-value">{formatDollar(report.totalValueAtHigh)}</span>
                  <span className="drop-stat-card-label">По пикам</span>
                </div>
              </div>
              {report.skippedChains.length > 0 && (
                <p className="drop-missed-note">
                  Не удалось прочитать: {report.skippedChains.join(", ")} — эти сети в отчёт не вошли
                </p>
              )}
            </div>
          )}

          {step === "top" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🥇</span>
              <h3 className="drop-slide-title">Самое ценное</h3>
              {report.hits.length === 0 ? (
                <p className="drop-empty">По этому адресу раздач не нашлось.</p>
              ) : (
                <div className="drop-top3-list">
                  {report.hits.slice(0, 3).map((hit, i) => (
                    <div key={hit.id} className={cn("drop-top3-card", i === 0 && "drop-top3-best")}>
                      <span className="drop-top3-rank">#{i + 1}</span>
                      <div className="drop-top3-info">
                        <span className="drop-top3-name">{hit.name}</span>
                        <span className="drop-top3-token">
                          {formatAmount(hit.amount)} {hit.token} · {formatDate(hit.receivedAt)}
                        </span>
                      </div>
                      <span className="drop-top3-value">{formatDollar(hit.valueAtHigh)}</span>
                    </div>
                  ))}
                </div>
              )}
              {earliest && (
                <p className="drop-missed-note">
                  Самая ранняя — {earliest.name}, {formatDate(earliest.receivedAt)}
                </p>
              )}
            </div>
          )}

          {step === "held" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">{held.length > 0 ? "💎" : "💸"}</span>
              <h3 className="drop-slide-title">
                {report.hits.length === 0
                  ? "Держать нечего"
                  : `${held.length} из ${report.hits.length} токенов ещё в кошельке`}
              </h3>
              {report.hits.length > 0 && (
                <div className="drop-list">
                  {report.hits.map((hit) => (
                    <div key={hit.id} className="drop-item">
                      <span className="drop-item-name">
                        {hit.name} <span className="drop-item-token">{hit.token}</span>
                      </span>
                      <span className={cn("drop-item-meta", hit.stillHolding && "drop-item-held")}>
                        {hit.stillHolding ? "держит" : "вышел"}
                        {hit.kind === "later" && " · получен позже раздачи"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === "missed" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🙈</span>
              <h3 className="drop-slide-title">Мимо прошло {report.missed.length}</h3>
              <p className="drop-missed-note">
                Токен этих раздач на адрес не приходил. Это не значит, что вы что-то потеряли:
                под условия каждой раздачи адрес мог и не подходить
              </p>
              <div className="drop-list">
                {report.missed.slice(0, 6).map((miss) => (
                  <div key={miss.id} className="drop-item drop-item-missed">
                    <span className="drop-item-name">
                      {miss.name} <span className="drop-item-token">{miss.token}</span>
                    </span>
                    <span className="drop-item-meta">
                      {formatDate(miss.airdropDate)} · {miss.chainTitle}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === "method" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🔍</span>
              <h3 className="drop-slide-title">Как это считается</h3>
              <ul className="drop-method">
                <li>
                  Читаем историю ERC-20 переводов адреса и ищем первый приход токена каждой раздачи.
                  Балансы «на сейчас» тут не при чём — продажа не стирает факт получения.
                </li>
                <li>
                  Если токен пришёл вскоре после раздачи, это отмечено как клейм. Покупку в тот же
                  период от клейма мы отличить не можем и не делаем вид, что можем.
                </li>
                <li>
                  Стоимость — количество, умноженное на исторический максимум цены. Это не то, что
                  вы выручили, а верхняя граница.
                </li>
                <li>
                  Покрываются только EVM-сети. Раздачи в Solana, Cosmos, TON и других сетях
                  ({report.unsupportedCount} шт.) сюда не входят.
                </li>
                <li>
                  Места в общем рейтинге получателей нет намеренно: без базы всех клеймеров такая
                  цифра была бы выдуманной.
                </li>
              </ul>
            </div>
          )}

          {step === "share" && (
            <div className="drop-slide drop-slide-share">
              <span className="drop-slide-icon">🎉</span>
              <h3 className="drop-slide-title">Готово</h3>
              <div className="drop-actions">
                <button type="button" className="more-cta-btn" onClick={copyShare}>
                  {copied ? (
                    <>
                      <Check size={16} /> Скопировано
                    </>
                  ) : (
                    <>
                      <Copy size={16} /> Поделиться
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="more-secondary-btn"
                  onClick={() => {
                    setReport(null);
                    setInput("");
                    setStep("input");
                  }}
                >
                  Другой кошелёк
                </button>
              </div>
            </div>
          )}

          {step !== "share" && (
            <div className="drop-controls">
              <div className="drop-progress">
                {STEP_ORDER.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    className={cn(
                      "drop-progress-dot",
                      STEP_ORDER.indexOf(step) >= i && "drop-progress-dot-active",
                    )}
                    title={STEP_LABELS[i]}
                    onClick={() => goToStep(id)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button type="button" className="more-secondary-btn" onClick={goNext}>
                Далее <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
