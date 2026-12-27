"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Search, Copy, Check, ChevronRight, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WalletReport } from "@/lib/airdrops/check";

/** Столько же кошельков принимает и бэкенд. */
const MAX_WALLETS = 5;
const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

const DEMO_WALLETS = [
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B",
];

type Step = "input" | "loading" | "total" | "stats" | "timeline" | "top" | "shares" | "share";

const STEP_ORDER: Step[] = ["total", "stats", "timeline", "top", "shares", "share"];
const STEP_LABELS = ["Сумма", "Итоги", "Таймлайн", "Лучшее", "Доли", "Поделиться"];

/**
 * Этапы ожидания — те же и в том же порядке, что и в бэкенде.
 * Секунды это оценка, а не измерение: одним запросом прогресс не передать,
 * поэтому и подписано «обычно», без процентов и фальшивой полосы.
 */
const LOADING_STAGES = [
  { at: 0, text: "Читаем историю переводов по сетям" },
  { at: 8, text: "Ищем приходы токенов раздач" },
  { at: 15, text: "Проверяем отправителей: раздатчик или биржа" },
  { at: 23, text: "Считаем цены на даты получения" },
  { at: 30, text: "Собираем отчёт" },
];

interface CheckerCatalog {
  drops: { token: string; name: string; chain: string; date: string }[];
  chains: { id: string; title: string }[];
}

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

function getBadge(total: number) {
  if (total >= 50000) return { label: "🏆 Легенда", className: "drop-badge-legendary" };
  if (total >= 10000) return { label: "⭐ Золото", className: "drop-badge-gold" };
  if (total >= 1000) return { label: "🔹 Серебро", className: "drop-badge-silver" };
  if (total > 0) return { label: "🔸 Бронза", className: "drop-badge-bronze" };
  return { label: "🫥 Пусто", className: "drop-badge-bronze" };
}

/**
 * Экран ожидания.
 *
 * Отчёт считается около полуминуты: читается история по восьми сетям,
 * проверяются отправители, подтягиваются цены на даты получения. Пустая
 * крутилка столько времени не держит, поэтому показываем, что происходит
 * на самом деле: сети зажигаются по очереди, лента перебирает раздачи,
 * которые сейчас сверяются, и подписан честный ожидаемый срок.
 */
function ScanLoader({ catalog, wallets }: { catalog: CheckerCatalog | null; wallets: string[] }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = performance.now();
    const id = setInterval(() => setElapsed((performance.now() - started) / 1000), 250);
    return () => clearInterval(id);
  }, []);

  const stage =
    [...LOADING_STAGES].reverse().find((s) => elapsed >= s.at) ?? LOADING_STAGES[0]!;

  const chains = catalog?.chains ?? [];
  // Сети «прочитываются» примерно за первые восемь секунд — зажигаем их
  // в том же темпе, в каком бэкенд их и обходит.
  const litChains = chains.length > 0 ? Math.min(chains.length, Math.floor(elapsed / 0.9) + 1) : 0;

  const drops = catalog?.drops ?? [];
  // Лента идёт по кругу: раздач полсотни, а ждать бывает и дольше.
  const cursor = drops.length > 0 ? Math.floor(elapsed * 3) % drops.length : 0;
  const window = drops.length > 0
    ? Array.from({ length: 7 }, (_, i) => drops[(cursor + i) % drops.length]!)
    : [];

  return (
    <div className="drop-scan">
      <div className="drop-scan-radar" aria-hidden>
        <span className="drop-scan-ring" />
        <span className="drop-scan-ring drop-scan-ring-2" />
        <span className="drop-scan-core" />
      </div>

      <p className="drop-scan-stage">{stage.text}</p>
      <p className="drop-scan-wallet">
        {wallets.map(shortAddress).join(" · ")}
      </p>

      {chains.length > 0 && (
        <ul className="drop-scan-chains">
          {chains.map((chain, i) => (
            <li key={chain.id} className={cn("drop-scan-chain", i < litChains && "drop-scan-chain-lit")}>
              {chain.title}
            </li>
          ))}
        </ul>
      )}

      {window.length > 0 && (
        <div className="drop-scan-strip" aria-hidden>
          {window.map((drop, i) => (
            <span
              key={`${drop.token}-${cursor}-${i}`}
              className={cn("drop-scan-chip", i === 3 && "drop-scan-chip-active")}
            >
              <span className="drop-scan-chip-token">{drop.token}</span>
              <span className="drop-scan-chip-name">{drop.name}</span>
            </span>
          ))}
        </div>
      )}

      <p className="drop-scan-hint">
        {drops.length > 0
          ? `Сверяем ${drops.length} ${plural(drops.length, "раздачу", "раздачи", "раздач")} по ${chains.length} ${plural(chains.length, "сети", "сетям", "сетям")} · обычно 20–40 секунд`
          : "Обычно 20–40 секунд"}
      </p>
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
      hit.tranches.map((tranche) => ({
        key: `${hit.id}-${tranche.receivedAt}`,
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
          `Ещё ${rest.length} ${plural(rest.length, "раздача", "раздачи", "раздач")}`,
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
  const [copied, setCopied] = useState(false);
  const [counter, setCounter] = useState(0);
  const [catalog, setCatalog] = useState<CheckerCatalog | null>(null);
  const animRef = useRef<number | undefined>(undefined);

  // Список раздач тянем заранее, пока пользователь вводит адрес: на экране
  // ожидания он должен быть уже готов, иначе лента появится с задержкой.
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/airdrops/list", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CheckerCatalog | null) => data && setCatalog(data))
      .catch(() => {
        /* без списка экран ожидания просто беднее, отчёт от этого не зависит */
      });
    return () => controller.abort();
  }, []);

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
    async (raw?: string[]) => {
      const list = [...new Set((raw ?? inputs).map((a) => a.trim()).filter(Boolean))];

      if (list.length === 0) {
        setError("Введите хотя бы один адрес");
        return;
      }
      const bad = list.find((a) => !EVM_ADDRESS.test(a));
      if (bad) {
        setError(`Не похоже на EVM-адрес: ${bad.slice(0, 12)}…`);
        return;
      }

      setError(null);
      setReport(null);
      setStep("loading");

      try {
        const response = await fetch(`/api/airdrops/check?addresses=${list.join(",")}`);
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
    [inputs, runCounter],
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
      `${badge.label} — аирдропы ${report.wallets.length > 1 ? `${report.wallets.length} кошельков` : shortAddress(report.wallets[0] ?? "")}\n` +
      `${formatDollar(report.totalValueAtHigh)} по историческим пикам` +
      (report.pricedAtDrop > 0 ? `, ${formatDollar(report.totalValueAtDrop)} на момент получения` : "") +
      "\n" +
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
          История известных раздач на проверяемых сетях: что пришло, когда и сколько это стоило по оценке сервиса. Нужен только публичный адрес.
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

          <div className="drop-demo-wallets">
            <span className="drop-demo-label">Примеры:</span>
            {DEMO_WALLETS.map((w) => (
              <button
                key={w}
                type="button"
                className="drop-demo-chip"
                onClick={() => {
                  setInputs([w]);
                  void check([w]);
                }}
              >
                {shortAddress(w)}
              </button>
            ))}
            <button
              type="button"
              className="drop-demo-chip"
              onClick={() => {
                setInputs([...DEMO_WALLETS]);
                void check([...DEMO_WALLETS]);
              }}
            >
              оба сразу
            </button>
          </div>
        </div>
      )}

      {step === "loading" && (
        <div className="drop-results drop-loading">
          <ScanLoader
            catalog={catalog}
            wallets={inputs.map((a) => a.trim()).filter(Boolean)}
          />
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
              {report.pricedAtDrop > 0 && (
                <div className="drop-pillars">
                  <div className="drop-pillar">
                    <span className="drop-pillar-label">При получении</span>
                    <span className="drop-pillar-value">{formatDollar(report.totalValueAtDrop)}</span>
                    <span className="drop-pillar-note">
                      {report.pricedAtDrop < report.hits.length
                        ? `по ${report.pricedAtDrop} из ${report.hits.length}`
                        : "по всем раздачам"}
                    </span>
                  </div>
                  <div className="drop-pillar drop-pillar-accent">
                    <span className="drop-pillar-label">На пике цены</span>
                    <span className="drop-pillar-value">{formatDollar(report.totalValueAtHigh)}</span>
                    <span className="drop-pillar-note">
                      {report.totalValueAtDrop > 0
                        ? `в ${(report.totalValueAtHigh / report.totalValueAtDrop).toFixed(1)} раза больше`
                        : "верхняя граница"}
                    </span>
                  </div>
                </div>
              )}
              <span className="drop-wallet-addr">{report.wallets.map(shortAddress).join(" · ")}</span>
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
              {/* Отдельной вкладки с методикой больше нет, но умолчать об
                  ограничениях нельзя — здесь то же самое в двух строках. */}
              <p className="drop-fineprint">
                Считаем по приходам токенов на адрес. Сумма по пикам — верхняя граница, а не то,
                что выручено. Покупку в дни раздачи от клейма не отличить.
                {report.unsupportedCount > 0 &&
                  ` Раздачи вне EVM (${report.unsupportedCount}) не покрываются.`}
              </p>
            </div>
          )}

          {step === "timeline" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">📈</span>
              <h3 className="drop-slide-title">
                {(() => {
                  const years = new Set(report.hits.map((h) => h.receivedAt.slice(0, 4))).size;
                  const parts = report.hits.reduce((sum, h) => sum + h.tranches.length, 0);
                  const base = `${report.hits.length} ${plural(report.hits.length, "раздача", "раздачи", "раздач")} за ${years} ${plural(years, "год", "года", "лет")}`;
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
              <h3 className="drop-slide-title">Самое ценное</h3>
              {report.hits.length === 0 ? (
                <p className="drop-empty">По этому адресу раздач не нашлось.</p>
              ) : (
                <div className="drop-top3-list">
                  {report.hits.slice(0, 5).map((hit, i) => (
                    <div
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
                      </div>
                      <span className="drop-top3-values">
                        <span className="drop-top3-value">{formatDollar(hit.valueAtHigh)}</span>
                        {hit.valueAtDrop !== null && (
                          <span className="drop-top3-drop">
                            {formatDollar(hit.valueAtDrop)} при получении
                          </span>
                        )}
                      </span>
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

          {step === "shares" && (
            <div className="drop-slide">
              <span className="drop-slide-icon">🧩</span>
              <h3 className="drop-slide-title">Из чего сложилась сумма</h3>
              <p className="drop-missed-note">
                Доля каждой раздачи в вашем же итоге по пикам — без сравнения с чужими кошельками
              </p>
              <Distribution hits={report.hits} total={report.totalValueAtHigh} />
            </div>
          )}

          {step === "share" && (
            <div className="drop-slide drop-slide-share">
              <div className="drop-card">
                <div className="drop-card-top">
                  <span className={cn("drop-badge-reveal", getBadge(report.totalValueAtHigh).className)}>
                    {getBadge(report.totalValueAtHigh).label}
                  </span>
                  <span className="drop-card-brand">alltools.tools</span>
                </div>

                <div className="drop-card-figures">
                  <div className="drop-card-figure">
                    <span className="drop-card-figure-label">На пике</span>
                    <span className="drop-card-figure-value">
                      {formatDollar(report.totalValueAtHigh)}
                    </span>
                  </div>
                  <div className="drop-card-figure">
                    <span className="drop-card-figure-label">При получении</span>
                    <span className="drop-card-figure-value">
                      {report.pricedAtDrop > 0 ? formatDollar(report.totalValueAtDrop) : "—"}
                    </span>
                  </div>
                </div>

                <div className="drop-card-row">
                  <span>
                    <b>{report.hits.length}</b>{" "}
                    {plural(report.hits.length, "раздача", "раздачи", "раздач")}
                  </span>
                  <span>
                    <b>{report.chains.length}</b>{" "}
                    {plural(report.chains.length, "сеть", "сети", "сетей")}
                  </span>
                  <span>
                    <b>{held.length}</b> ещё в кошельке
                  </span>
                </div>

                {earliest && (
                  <div className="drop-card-foot">
                    Первая раздача — {earliest.name}, {formatDate(earliest.receivedAt)}
                  </div>
                )}
              </div>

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
                    setInputs([""]);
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
                      step === id && "drop-progress-dot-current",
                    )}
                    title={STEP_LABELS[i]}
                    aria-label={STEP_LABELS[i]}
                    onClick={() => goToStep(id)}
                  />
                ))}
                <span className="drop-progress-label">
                  {STEP_LABELS[STEP_ORDER.indexOf(step)]}
                </span>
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
