"use client";

import { useState, useCallback, useEffect, useId, useRef } from "react";
import { Minus, Plus } from "lucide-react";

interface CalcState {
  capital: number;
  riskPercent: number;
  riskReward: number;
  winRate: number;
  trades: number;
}

function StepInput({
  label,
  hint,
  prefix,
  suffix,
  value,
  min,
  max,
  step,
  whole = false,
  onChange,
}: {
  label: string;
  hint: string;
  prefix?: string;
  suffix?: string;
  value: number;
  min: number;
  max?: number;
  step: number;
  whole?: boolean;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (v: number) => Math.min(Math.max(whole ? Math.round(v) : v, min), max ?? Infinity);

  return (
    <div className="calc-field">
      <label className="calc-label" htmlFor={id}>{label}</label>
      <div className="calc-input-wrap">
        {prefix && <span className="calc-prefix">{prefix}</span>}
        <input
          id={id}
          type="number"
          className="calc-input"
          value={draft ?? value}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            const parsed = e.target.valueAsNumber;
            setDraft(raw);
            if (Number.isFinite(parsed)) onChange(clamp(parsed));
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          min={min}
          max={max}
          step={step}
          inputMode="decimal"
        />
        {suffix && <span className="calc-suffix">{suffix}</span>}
        <div className="calc-steppers">
          <button type="button" className="calc-step-btn" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label={`Уменьшить: ${label}`}>
            <Minus size={14} strokeWidth={2.5} />
          </button>
          <button type="button" className="calc-step-btn" onClick={() => onChange(clamp(value + step))} disabled={max !== undefined && value >= max} aria-label={`Увеличить: ${label}`}>
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <span className="calc-hint" id={`${id}-hint`}>{hint}</span>
    </div>
  );
}

export function TradingCalc() {
  const [state, setState] = useState<CalcState>({ capital: 1000, riskPercent: 1, riskReward: 3, winRate: 80, trades: 50 });
  const [egg, setEgg] = useState<string | null>(null);
  const eggTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const eggCooldown = useRef(false);
  useEffect(() => () => clearTimeout(eggTimer.current), []);

  const showEgg = useCallback((msg: string) => {
    if (eggCooldown.current) return;
    eggCooldown.current = true;
    setEgg(msg);
    clearTimeout(eggTimer.current);
    eggTimer.current = setTimeout(() => {
      setEgg(null);
      eggCooldown.current = false;
    }, 2500);
  }, []);

  const set = useCallback((key: keyof CalcState, value: number) => {
    setState((s) => ({ ...s, [key]: value }));
    if (value === 777) showEgg("jackpot!");
    else if (key === "capital" && value === 0) showEgg("entrepreneur speedrun any%");
    else if (key === "riskPercent" && value === 100) showEgg("ты либо легенда, либо бомж");
  }, [showEgg]);

  const riskAmount = state.capital * (state.riskPercent / 100);
  const rewardAmount = riskAmount * state.riskReward;
  const wins = Math.round(state.trades * (state.winRate / 100));
  const losses = state.trades - wins;
  const totalProfit = wins * rewardAmount;
  const totalLoss = losses * riskAmount;
  const netProfit = totalProfit - totalLoss;
  const finalCapital = state.capital + netProfit;
  // При капитале 0 деление давало NaN, и «+NaN% ROI» попадало прямо в интерфейс.
  const roi = state.capital > 0 ? (netProfit / state.capital) * 100 : 0;
  const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : totalProfit > 0 ? Infinity : null;
  const avgProfit = state.trades > 0 ? netProfit / state.trades : 0;

  return (
    <section className="more-section">
      <div className="more-section-head"><h2 className="more-section-title">Калькулятор трейдера</h2><p className="more-section-desc">Посчитайте результат по заданным допущениям</p></div>
      {egg && <div className="calc-egg">{egg}</div>}
      <div className="calc-layout">
        <div className="calc-inputs">
          <StepInput label="Начальный капитал" hint="" prefix="$" value={state.capital} min={0} step={100} onChange={(v) => set("capital", v)} />
          <StepInput label="Риск от начального капитала" hint={`Риск: $${riskAmount.toFixed(2)}`} suffix="%" value={state.riskPercent} min={0} max={100} step={0.5} onChange={(v) => set("riskPercent", v)} />
          <StepInput label="Риск к прибыли" hint={`Прибыль: $${rewardAmount.toFixed(2)}`} prefix="1:" value={state.riskReward} min={1} step={0.5} onChange={(v) => set("riskReward", v)} />
          <StepInput label="Доля прибыльных сделок" hint={state.trades > 0 ? `${wins} из ${state.trades}` : ""} suffix="%" value={state.winRate} min={0} max={100} step={5} onChange={(v) => set("winRate", v)} />
          <StepInput label="Количество сделок" hint="" value={state.trades} min={1} step={10} whole onChange={(v) => set("trades", v)} />
        </div>
        <div className="calc-result">
          <div className="calc-result-main" aria-live="polite" aria-atomic="true">
            <span className="calc-result-label">Расчётный капитал</span>
            <span className="calc-result-value">${finalCapital.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="calc-result-delta" style={{ color: netProfit >= 0 ? "var(--accent-text)" : "#f87171" }}>{netProfit >= 0 ? "+" : ""}${netProfit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({netProfit >= 0 ? "+" : ""}{roi.toFixed(2)}% ROI)</span>
          </div>
          <div className="calc-details">
            <div className="calc-detail-row"><span>Прибыльные сделки</span><span>{wins} × ${rewardAmount.toFixed(2)}</span><span style={{ color: "var(--accent-text)" }}>+${totalProfit.toFixed(2)}</span></div>
            <div className="calc-detail-row"><span>Убыточные сделки</span><span>{losses} × ${riskAmount.toFixed(2)}</span><span style={{ color: "#f87171" }}>-${totalLoss.toFixed(2)}</span></div>
            <div className="calc-detail-row calc-detail-total"><span>Результат до издержек</span><span /><span style={{ color: netProfit >= 0 ? "var(--accent-text)" : "#f87171" }}>{netProfit >= 0 ? "+" : ""}${netProfit.toFixed(2)}</span></div>
          </div>
          <div className="calc-stats">
            <div className="calc-stat"><span className="calc-stat-label">Доля прибыльных в расчёте</span><span className="calc-stat-value">{((wins / state.trades) * 100).toLocaleString("ru-RU", { maximumFractionDigits: 1 })}%</span></div>
            <div className="calc-stat"><span className="calc-stat-label">Profit Factor</span><span className="calc-stat-value">{profitFactor === Infinity ? "∞" : (profitFactor?.toFixed(2) ?? "—")}</span></div>
            <div className="calc-stat"><span className="calc-stat-label">Средний результат</span><span className="calc-stat-value">${avgProfit.toFixed(2)}</span></div>
          </div>
          <div className="calc-tip"><span>Риск на сделку фиксирован от начального капитала. Не учитываются комиссии, проскальзывание, реинвестирование или остановка торговли при исчерпании капитала. Это сценарий, а не бэктест.</span></div>
        </div>
      </div>
    </section>
  );
}
