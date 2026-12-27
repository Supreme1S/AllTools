"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Search, Copy, Check, ChevronLeft, ChevronRight, Plus, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WalletReport } from "@/lib/airdrops/check";
import { getChain } from "@/lib/airdrops/chains";
import { DEMO_REPORT } from "./airdrop-demo";
import styles from "./Playground.module.css";

/** Столько же кошельков принимает и бэкенд. */
const MAX_WALLETS = 5;
const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

type Step = "input" | "loading" | "total" | "stats" | "timeline" | "top" | "shares" | "share";
type ReportMode = "demo" | "live";

const STEP_ORDER: Step[] = ["total", "stats", "timeline", "top", "shares", "share"];
const STEP_LABELS = ["Обзор", "Покрытие", "Таймлайн", "Переводы", "Доли", "Итог"];

function formatDollar(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

/** Короткая запись суммы для подписей графика: $21.0K вместо $20 967. */
function formatCompact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(n / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}K`;
  return `$${Math.round(n)}`;
}

function formatAmount(n: number): string {
  if (n >= 1000) return n.toLocaleString("ru-RU", { maximumFractionDigits: 0 });
  if (n >= 1) return n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  return n.toLocaleString("ru-RU", { maximumFractionDigits: 6 });
}

/** Русское склонение по числу: 1 год, 2 года, 5 лет. */
function plural(n: number, one: string, few: string, many: string): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  const mod10 = n % 10;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

function shortAddress(value: string): string {
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

/** Короткая дата под столбиком: 13.03.24. */
function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

/**
 * Подпись раздачи. У программ с несколькими раундами к названию добавляется
 * дата: нумеровать волны своими номерами нельзя — они не совпадают с
 * официальными, и «#2» читалось бы как второй раунд проекта.
 */
function hitLabel(hit: WalletReport["hits"][number]): string {
  return hit.waveCount > 1 ? `${hit.name} · ${shortDate(hit.receivedAt)}` : hit.name;
}

function ScanLoader({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="drop-scan">
      <div className="drop-scan-radar" aria-hidden>
        <span className="drop-scan-ring" />
        <span className="drop-scan-ring drop-scan-ring-2" />
        <span className="drop-scan-core" />
      </div>
      <p className="drop-scan-stage" role="status">Ждём ответ обозревателей блокчейна</p>
      <p className="drop-scan-hint">Проверка может занять до минуты. Обозреватели не сообщают точный прогресс.</p>
      <button type="button" className="more-secondary-btn" onClick={onCancel}>Отменить ожидание</button>
    </div>
  );
}

/**
 * Таймлайн: столбик на каждый приход, а не на раздачу целиком.
 *
 * Раздачу часто выдают частями: AEVO приходил восемью траншами за три месяца,
 * и цена между первым и последним успела измениться вдвое. Один столбик на всю
 * раздачу это скрывал, поэтому каждый приход стоит отдельно — со своей датой и
 * ценой своего дня.
 *
 * Высота логарифмическая: при линейной один транш на $60 000 прижимает
 * остальные к нулю, и график перестаёт что-либо показывать.
 */
function Timeline({ hits }: { hits: WalletReport["hits"] }) {
  const points = hits
    .flatMap((hit) =>
      hit.tranches.map((tranche, index) => ({
        key: `${hit.id}-${index}`,
        token: hit.token,
        name: hit.name,
        receivedAt: tranche.receivedAt,
        amount: tranche.amount,
        price: tranche.price,
        value: tranche.value,
        valueAtHigh: Math.round(tranche.amount * hit.athPrice),
      })),
    )
    .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));

  if (points.length === 0) return null;

  const max = Math.max(...points.map((p) => p.valueAtHigh), 1);
  const scale = (value: number) =>
    Math.max(6, (Math.log10(Math.max(value, 1) + 1) / Math.log10(max + 1)) * 100);

  const groups = new Map<string, typeof points>();
  for (const point of points) {
    const year = point.receivedAt.slice(0, 4);
    const list = groups.get(year);
    if (list) list.push(point);
    else groups.set(year, [point]);
  }

  return (
    <div className="drop-timeline">
      <div className="drop-timeline-scroll">
        <div className="drop-timeline-groups">
          {[...groups].map(([year, items]) => (
            <div key={year} className="drop-timeline-group">
              <div className="drop-timeline-bars">
                {items.map((point) => (
                  <div
                    key={point.key}
                    className="drop-timeline-col"
                    title={
                      `${point.name} · ${formatDate(point.receivedAt)}\n` +
                      `${formatAmount(point.amount)} ${point.token}` +
                      (point.price !== null
                        ? ` по $${point.price.toFixed(point.price < 1 ? 4 : 2)} = ${formatDollar(point.value ?? 0)}`
                        : "") +
                      `\nна пике: ${formatDollar(point.valueAtHigh)}`
                    }
                  >
                    <span className="drop-timeline-peak">{formatCompact(point.valueAtHigh)}</span>
                    <span className="drop-timeline-drop">
                      {point.value !== null ? formatCompact(point.value) : "—"}
                    </span>
                    <span className="drop-timeline-track">
                      <span
                        className="drop-timeline-bar"
                        style={{ height: `${scale(point.valueAtHigh)}%` }}
                      />
                    </span>
                    <span className="drop-timeline-token">{point.token}</span>
                    <span className="drop-timeline-amount">{formatAmount(point.amount)}</span>
                    <span className="drop-timeline-date">{shortDate(point.receivedAt)}</span>
                  </div>
                ))}
              </div>
              <span className="drop-timeline-year">{year}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Из чего сложилась сумма: доля каждой раздачи в собственном итоге.
 *
 * Именно в собственном — сравнения с чужими кошельками тут нет и быть не
 * может: для него нужна база всех получателей, а без неё процент был бы
 * нарисованным. Эта же доля считается из наших цифр и проверяема.
 */
function Distribution({ hits, total }: { hits: WalletReport["hits"]; total: number }) {
  if (hits.length === 0 || total <= 0) return null;

  const shown = hits.slice(0, 12);
  const rest = hits.slice(12);
  const restValue = rest.reduce((sum, h) => sum + h.valueAtHigh, 0);

  const row = (key: string, label: string, sub: string, value: number) => {
    const share = (value / total) * 100;
    return (
      <li key={key} className="drop-share-row">
        <div className="drop-share-head">
          <span className="drop-share-name">
            {label}
            <span className="drop-share-sub">{sub}</span>
          </span>
          <span className="drop-share-figures">
            <span className="drop-share-percent">
              {share >= 1 ? share.toFixed(share >= 10 ? 0 : 1) : "<1"}%
            </span>
            <span className="drop-share-value">{formatDollar(value)}</span>
          </span>
        </div>
        <div className="drop-share-track">
          <span className="drop-share-fill" style={{ width: `${Math.max(share, 0.6)}%` }} />
        </div>
      </li>
    );
  };

  return (
    <ul className="drop-shares">
      {shown.map((hit) => row(hit.id, hitLabel(hit), hit.token, hit.valueAtHigh))}
      {rest.length > 0 &&
        row(
          "rest",
          `Ещё ${rest.length} ${plural(rest.length, "совпадение", "совпадения", "совпадений")}`,
          "суммарно",
          restValue,
        )}
    </ul>
  );
}

export function AirdropChecker() {
  const [inputs, setInputs] = useState<string[]>([""]);
  const [report, setReport] = useState<WalletReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("input");
  const [copyState, setCopyState] = useState<"idle" | "done" | "error">("idle");
  const [mode, setMode] = useState<ReportMode>("live");
  const [counter, setCounter] = useState(0);
  const animRef = useRef<number | undefined>(undefined);
  const activeRequest = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const firstAddressRef = useRef<HTMLInputElement>(null);
  const restoreInputFocus = useRef(false);

  useEffect(() => () => {
    if (animRef.current !== undefined) cancelAnimationFrame(animRef.current);
    activeRequest.current?.abort();
  }, []);

  useEffect(() => {
    if (step === "input" && restoreInputFocus.current) {
      restoreInputFocus.current = false;
      firstAddressRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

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
    async () => {
      const list = [...new Set(inputs.map((a) => a.trim().toLowerCase()).filter(Boolean))];

      if (list.length === 0) {
        setError("Введите хотя бы один адрес");
        return;
      }
      const bad = list.find((a) => !EVM_ADDRESS.test(a));
      if (bad) {
        setError("Проверьте адрес: нужен 0x и ещё 40 шестнадцатеричных символов.");
        return;
      }

      if (activeRequest.current) return;
      const controller = new AbortController();
      activeRequest.current = controller;
      setError(null);
      setReport(null);
      setMode("live");
      setCopyState("idle");
      setStep("loading");

      try {
        const response = await fetch("/api/airdrops/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ addresses: list }),
          signal: controller.signal,
          cache: "no-store",
        });
        const data: unknown = await response.json();
        if (!response.ok) {
          const message = (data as { error?: string }).error;
          throw new Error(message ?? "Не получилось проверить адрес");
        }
        const result = data as WalletReport;
        if (!Array.isArray(result.hits) || !Array.isArray(result.readChains)) {
          throw new Error("Сервис вернул неполный отчёт. Попробуйте позже.");
        }
        setReport(result);
        setStep("total");
        runCounter(result.totalValueAtHigh);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Не получилось проверить адрес");
        setStep("input");
      } finally {
        if (activeRequest.current === controller) activeRequest.current = null;
      }
    },
    [inputs, runCounter],
  );

  const openDemo = () => {
    setError(null);
    setCopyState("idle");
    setMode("demo");
    setReport(DEMO_REPORT);
    setStep("total");
    runCounter(DEMO_REPORT.totalValueAtHigh);
  };

  const clearReport = () => {
    restoreInputFocus.current = true;
    setInputs([""]);
    setReport(null);
    setCopyState("idle");
    setStep("input");
  };
  const cancel = () => {
    restoreInputFocus.current = true;
    activeRequest.current?.abort();
    activeRequest.current = null;
    setStep("input");
  };

  const hasHits = Boolean(report?.hits.length);
  const chapters = hasHits ? STEP_ORDER : STEP_ORDER.filter((id) => !["timeline", "top", "shares"].includes(id));
  const index = chapters.indexOf(step);
  const isResult = report !== null && index >= 0;
  useEffect(() => {
    if (isResult) resultRef.current?.focus({ preventScroll: true });
  }, [isResult]);

  const goToStep = (next: Step) => {
    setStep(next);
    if (next === "total" && report) setCounter(report.totalValueAtHigh);
  };

  const copyShare = async () => {
    if (!report || mode !== "live" || !hasHits) return;
    const text = [
      "История раздач · AllTools",
      `Возможных раздач без подтверждения клейма: ${report.hits.length}. Сумма по справочным историческим пикам: ${formatDollar(report.totalValueAtHigh)}.`,
      "Расчёт не показывает доход или право на получение. Адрес не включён.",
      "https://alltools.tools/more",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("done");
    } catch {
      setCopyState("error");
    }
  };

  const isDemo = mode === "demo";
  const noSources = !isDemo && report !== null && !report.readChains.length && !report.limitedChains.length;
  const earliest = report?.hits.reduce(
    (min, h) => (min && min.receivedAt <= h.receivedAt ? min : h),
    undefined as (typeof report.hits)[number] | undefined,
  );

  return (
    <section className="more-section">
      <div className="more-section-head">
        <h2 className="more-section-title">История аирдропов</h2>
        <p className="more-section-desc">
          Ищем переводы от вероятных раздатчиков. Нужен только публичный адрес. Подтвердить клейм по одному переводу нельзя.
        </p>
      </div>

      {step === "input" && (
        <div className="drop-check-inputs">
          <div className="drop-wallet-rows">
            {inputs.map((value, i) => (
              <div key={i} className="drop-wallet-input">
                <Search size={18} className="drop-input-icon" />
                <input
                  type="text"
                  ref={i === 0 ? firstAddressRef : undefined}
                  className="drop-input"
                  aria-label={`Публичный адрес кошелька ${i + 1}`}
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? "airdrop-check-error" : undefined}
                  placeholder={i === 0 ? "0x…" : "ещё один адрес"}
                  value={value}
                  onChange={(e) =>
                    setInputs((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))
                  }
                  onPaste={(e) => {
                    // Список адресов из заметок вставляется целиком — разложим по строкам.
                    const chunks = e.clipboardData
                      .getData("text")
                      .split(/[\s,;]+/)
                      .map((c) => c.trim())
                      .filter(Boolean);
                    if (chunks.length < 2) return;
                    e.preventDefault();
                    setInputs((prev) => {
                      const next = [...prev];
                      next.splice(i, 1, ...chunks);
                      return next.slice(0, MAX_WALLETS);
                    });
                  }}
                  onKeyDown={(e) => e.key === "Enter" && check()}
                  spellCheck={false}
                  autoComplete="off"
                />
                {inputs.length > 1 && (
                  <button
                    type="button"
                    className="drop-wallet-remove"
                    aria-label={`Убрать адрес ${i + 1}`}
                    onClick={() => setInputs((prev) => prev.filter((_, j) => j !== i))}
                  >
                    <X size={15} strokeWidth={2.4} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="drop-wallet-actions">
            {inputs.length < MAX_WALLETS && (
              <button
                type="button"
                className="drop-add-wallet"
                onClick={() => setInputs((prev) => [...prev, ""])}
              >
                <Plus size={15} strokeWidth={2.4} />
                Добавить кошелёк
              </button>
            )}
            <button type="button" className="more-cta-btn" onClick={() => check()}>
              Проверить
            </button>
          </div>

          {error && <p className="drop-error" role="alert" id="airdrop-check-error">{error}</p>}

          <div className={styles.demoCallout}>
            <Sparkles size={18} aria-hidden />
            <p><strong>Сначала посмотреть?</strong> Демо на вымышленных данных не отправляет адрес и работает без сети.</p>
            <button type="button" className="more-secondary-btn" onClick={openDemo}>Открыть демо</button>
          </div>
          <p className="drop-fineprint">
            Отправляем введённый публичный адрес на сервер AllTools и в обозреватели поддерживаемых сетей.
            Не подключайте кошелёк: подпись, пароль и секретная фраза не нужны.
          </p>
        </div>
      )}

      {step === "loading" && (
        <div className="drop-results drop-loading"><ScanLoader onCancel={cancel} /></div>
      )}

      {report && isResult && (
        <div className={cn("drop-results", styles.story)} ref={resultRef} tabIndex={-1}
          aria-label={isDemo ? "Демонстрационная история" : "Результат проверки истории"}>
          <div className={styles.storyBar}>
            <span className={cn(styles.badge, isDemo && styles.demoBadge)}>
              {isDemo ? "ДЕМО · ВЫМЫШЛЕННЫЕ ДАННЫЕ" : "ПУБЛИЧНАЯ ИСТОРИЯ · ERC-20"}
            </span>
            <button type="button" className="more-secondary-btn" onClick={clearReport}>
              {isDemo ? "К проверке адреса" : "Новая проверка"}
            </button>
          </div>
          <nav className={styles.chapters} aria-label="Главы истории">
            {chapters.map((id) => (
              <button key={id} type="button" aria-current={step === id ? "step" : undefined}
                onClick={() => goToStep(id)}>{STEP_LABELS[STEP_ORDER.indexOf(id)]}</button>
            ))}
          </nav>
          {step === "total" && (
            <div className="drop-slide drop-slide-hero">
              {hasHits ? (
                <>
                  <span className={styles.kicker}>{report.hits.length} {plural(report.hits.length, "совпадение", "совпадения", "совпадений")} {isDemo ? "в учебном примере" : "с вероятными раздатчиками · клеймы не подтверждены"}</span>
                  <span className="drop-total-value" aria-hidden>{formatDollar(counter)}</span>
                  <span className="sr-only">{formatDollar(report.totalValueAtHigh)}</span>
                  <span className="drop-total-label">Сумма по справочным пикам цен, не выручка</span>
                  <div className={styles.metrics}>
                    <div><small>Оценка при получении</small><strong>{report.pricedAtDrop > 0 ? formatDollar(report.totalValueAtDrop) : "Нет цены"}</strong>
                    <span>Есть оценка у {report.pricedAtDrop} из {report.hits.length} совпадений</span></div>
                    <div><small>Сети с совпадениями</small><strong>{report.chains.length}</strong><span>{report.chains.join(", ")}</span></div>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="drop-slide-title">{noSources ? "Нет данных от обозревателей" : "В просмотренной истории нет совпадений"}</h3>
                  <p className="drop-missed-note">{noSources
                    ? "Не удалось получить историю. Это не означает, что адрес ничего не получал."
                    : "Сверили доступные переводы с каталогом. Другие раздачи, сети и непрочитанная часть истории этим результатом не исключаются."}</p>
                </>
              )}
              {isDemo ? <p className="drop-fineprint">Названия, суммы и даты придуманы, чтобы показать формат.</p>
                : <span className="drop-wallet-addr">{report.wallets.map(shortAddress).join(" · ")}</span>}
            </div>
          )}

          {step === "stats" && (
            <div className="drop-slide">
              <h3 className="drop-slide-title">Что покрывает отчёт</h3>
              {isDemo ? <p className="drop-missed-note">Учебные строки. Ни сеть, ни адрес не запрашивались.</p> : (
                <ul className={styles.coverage}>
                  <li><b>Ответили полностью в пределах запроса:</b> {report.readChains.join(", ") || "нет"}</li>
                  <li><b>Частичная история или лимит записей:</b> {report.limitedChains.join(", ") || "нет"}</li>
                  <li><b>История недоступна:</b> {report.skippedChains.join(", ") || "нет"}</li>
                  <li><b>Не удалось классифицировать:</b> {report.unsupportedCount}</li>
                </ul>
              )}
              <p className="drop-fineprint">
                Сверяем сеть, контракт токена и признаки раздатчика у отправителя. Проверяем до 18 отправителей по парам «сеть и токен» на отчёт. Одного совпадения по дате недостаточно.
                Это не подтверждает, что перевод был клеймом: покупка или обычный перевод могут выглядеть так же.
                Оценки по историческим ценам приблизительны; право на получение, текущая стоимость и прибыль не проверяются.
              </p>
              {!!report.excludedTokens?.length && <p className="drop-fineprint">Есть переводы без достаточных признаков раздачи. В сумму не включены: {report.excludedTokens.join(", ")}.</p>}
              {!!report.unavailableCampaigns?.length && <details className="drop-fineprint">
                <summary>Какие кампании не удалось проверить ({report.unavailableCampaigns.length})</summary>
                <p>{report.unavailableCampaigns.join(", ")}</p>
              </details>}
              {!isDemo && <p className="drop-fineprint">Охват: поддерживаемые EVM-сети, каталог известных токенов, до 2 000 записей на сеть и адрес. Резервный источник возвращает последнюю страницу поступлений. Если есть продолжение, история отмечена как частичная. Solana, TON и другие не-EVM-сети не проверяются.</p>}
            </div>
          )}

          {step === "timeline" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">📈</span>
              <h3 className="drop-slide-title">
                {(() => {
                  const years = new Set(report.hits.map((h) => h.receivedAt.slice(0, 4))).size;
                  const parts = report.hits.reduce((sum, h) => sum + h.tranches.length, 0);
                  const base = `${report.hits.length} ${plural(report.hits.length, "совпадение", "совпадения", "совпадений")} за ${years} ${plural(years, "год", "года", "лет")}`;
                  return parts > report.hits.length
                    ? `${base}, ${parts} ${plural(parts, "приход", "прихода", "приходов")}`
                    : base;
                })()}
              </h3>
              <p className="drop-missed-note">
                Столбик — один приход: сверху стоимость на пике, под ней при получении,
                снизу количество и дата. Раздачу часто выдают частями, и цена между
                первой и последней успевает измениться
              </p>
              <Timeline hits={report.hits} />
            </div>
          )}

          {step === "top" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🥇</span>
              <h3 className="drop-slide-title">Крупнейшие совпадения</h3>
              {report.hits.length === 0 ? (
                <p className="drop-empty">В доступной истории нет совпадений.</p>
              ) : (
                <div className="drop-top3-list">
                  {report.hits.slice(0, 5).map((hit, i) => {
                    const explorer = !isDemo && /^0x[0-9a-f]{64}$/i.test(hit.txHash) ? getChain(hit.chain)?.blockscout : null;
                    return <div
                      key={hit.id}
                      className={cn("drop-top3-card", i === 0 && "drop-top3-best")}
                      style={{
                        "--share": `${Math.max(4, (hit.valueAtHigh / Math.max(report.hits[0]?.valueAtHigh ?? 1, 1)) * 100)}%`,
                      } as React.CSSProperties}
                    >
                      <span className="drop-top3-rank">#{i + 1}</span>
                      <div className="drop-top3-info">
                        <span className="drop-top3-name">{hitLabel(hit)}</span>
                        <span className="drop-top3-token">
                          {formatAmount(hit.amount)} {hit.token} · {formatDate(hit.receivedAt)}
                        </span>
                        {explorer && <a className={styles.txLink} href={`${explorer}/tx/${hit.txHash}`} target="_blank" rel="noopener noreferrer">Открыть первый перевод</a>}
                      </div>
                      <span className="drop-top3-values">
                        <span className="drop-top3-value">{formatDollar(hit.valueAtHigh)}</span>
                        {hit.valueAtDrop !== null && (
                          <span className="drop-top3-drop">
                            {formatDollar(hit.valueAtDrop)} при получении
                          </span>
                        )}
                      </span>
                    </div>;
                  })}
                </div>
              )}
              {earliest && (
                <p className="drop-missed-note">
                  Самая ранняя — {earliest.name}, {formatDate(earliest.receivedAt)}
                </p>
              )}
            </div>
          )}

          {step === "shares" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🧩</span>
              <h3 className="drop-slide-title">Из чего сложилась сумма</h3>
              <p className="drop-missed-note">
                Доля каждого совпадения в вашем же итоге по пикам — без сравнения с чужими кошельками
              </p>
              <Distribution hits={report.hits} total={report.totalValueAtHigh} />
            </div>
          )}

          {step === "share" && (
            <div className="drop-slide drop-slide-share">
              <div className="drop-card">
                <div className="drop-card-top">
                  <strong>{isDemo ? "Учебная карточка" : "История аирдропов"}</strong>
                  <span className="drop-card-brand">alltools.tools</span>
                </div>
                <div className="drop-card-figures">
                  <div className="drop-card-figure">
                    <span className="drop-card-figure-label">Возможных раздач</span>
                    <span className="drop-card-figure-value">{noSources ? "—" : report.hits.length}</span>
                  </div>
                  <div className="drop-card-figure">
                    <span className="drop-card-figure-label">Оценка по пикам</span>
                    <span className="drop-card-figure-value">{hasHits ? formatDollar(report.totalValueAtHigh) : "—"}</span>
                  </div>
                </div>
                <p className="drop-fineprint">{isDemo ? "Вымышленные данные, не пользовательский отчёт." : noSources ? "История недоступна. Проверить раздачи не удалось." : "Клеймы не подтверждены. Оценка по пикам не показывает выручку."}</p>
              </div>

              {!isDemo && hasHits && (
                <div className="drop-actions">
                  <button type="button" className="more-cta-btn" onClick={copyShare}>
                    {copyState === "done" ? <><Check size={16} aria-hidden /> Скопировано</>
                      : <><Copy size={16} aria-hidden /> Скопировать итог без адреса</>}
                  </button>
                  {copyState === "error" && <span role="alert">Браузер не разрешил копирование.</span>}
                </div>
              )}
            </div>
          )}

          <div className={styles.storyControls}>
            <button type="button" className="more-secondary-btn" disabled={index === 0} onClick={() => goToStep(chapters[index - 1]!)}>
              <ChevronLeft size={14} aria-hidden /> Назад
            </button>
            <span aria-live="polite">Глава {index + 1} из {chapters.length}</span>
            {index < chapters.length - 1 ? <button type="button" className="more-secondary-btn" onClick={() => goToStep(chapters[index + 1]!)}>
              Далее <ChevronRight size={14} aria-hidden />
            </button> : <button type="button" className="more-secondary-btn" onClick={clearReport}>Готово</button>}
          </div>
        </div>
      )}
    </section>
  );
}
