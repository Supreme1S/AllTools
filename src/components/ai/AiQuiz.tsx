"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { resolveOutboundUrl } from "@/lib/catalog/referral-lookup";
import {
  QUIZ_Q1,
  QUIZ_Q2,
  QUIZ_Q3,
  QUIZ_CATEGORY_LABELS,
  SHORTCUT_RESULTS,
  type QuizAnswers,
  type QuizStep,
  type QuizResult,
} from "@/lib/ai/config";
import type { Service } from "@/types";
import { editorialQuizResults } from "@/lib/ai/editorial-quiz";
import { AiLogoCarousel } from "./AiLogoCarousel";
import { ProtocolIcon } from "@/components/ProtocolIcon";

type Phase = "intro" | "questions" | "results";
type Step = 0 | 1 | 2; // 0=Q1, 1=Q2, 2=Q3

export function AiQuiz({
  tools,
  onClose,
  openCatalog,
}: {
  tools: Service[];
  onClose: () => void;
  openCatalog: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState<Step>(0);
  const [leaving, setLeaving] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [shortcutResults, setShortcutResults] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closing = useRef(false);

  const handleClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (timer.current) clearTimeout(timer.current);
    setLeaving(true);
    timer.current = setTimeout(onClose, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450);
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (phase === "questions" || phase === "results") {
      dialogRef.current?.querySelector<HTMLElement>(".quiz-slide-active h3")?.focus({ preventScroll: true });
    }
  }, [phase, step]);

  const handleBack = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    setPulse(false);
    if (phase === "results") {
      setPhase("questions");
      setStep(shortcutResults ? 0 : 2);
      setShortcutResults(false);
    } else if (step === 0) setPhase("intro");
    else setStep(step === 1 ? 0 : 1);
  };

  const handleAnswer = (stepId: string, optionId: string) => {
    if (timer.current || closing.current) return;
    setAnswers((prev) => ({ ...prev, [stepId]: optionId }));
    if (stepId === "task" && optionId === "chat") {
      setShortcutResults(true);
      setPhase("results");
      return;
    }
    const next = () => {
      timer.current = null;
      setPulse(false);
      if (stepId === "task") setStep(1);
      else if (stepId === "q2") setStep(2);
      else setPhase("results");
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) next();
    else {
      setPulse(true);
      timer.current = setTimeout(next, 220);
    }
  };

  const task = answers.task ?? "";
  const q2Config = task && task !== "chat" ? QUIZ_Q2[task] : null;
  const currentStep: QuizStep | null =
    step === 0
      ? QUIZ_Q1
      : step === 1 && q2Config
        ? { id: "q2", question: q2Config.question, options: q2Config.options }
        : step === 2
          ? QUIZ_Q3
          : null;

  const totalSteps = 3;
  const displayResults = shortcutResults
    ? SHORTCUT_RESULTS
    : editorialQuizResults({ task, q2: answers.q2 ?? "", budget: answers.budget ?? "" });
  const taskLabel = QUIZ_CATEGORY_LABELS[task] ?? "";

  const toolMap = useMemo(() => {
    const map = new Map<string, Service>();
    for (const t of tools) {
      map.set(t.slug, t);
      map.set(
        t.domain.toLowerCase().replace(/^www\./, ""),
        t,
      );
      map.set(t.name.toLowerCase(), t);
    }
    return map;
  }, [tools]);

  const getToolImage = (r: QuizResult): string | null => {
    const tool = toolMap.get(r.slug) ??
      toolMap.get(r.domain.toLowerCase().replace(/^www\./, "")) ??
      toolMap.get(r.name.toLowerCase());
    return tool?.image ?? r.image ?? null;
  };

  return (
    <div
      className={`ai-quiz-overlay${leaving ? " ai-quiz-overlay-leaving" : ""}`}
    >
      <div
        className={`ai-quiz-card${phase === "intro" ? " ai-quiz-card-intro" : ""}`}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Подбор ИИ"
        onKeyDown={(event) => {
          if (event.key === "Escape") { event.preventDefault(); handleClose(); }
          if (event.key !== "Tab") return;
          const items = [...event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href]',
          )].filter((el) => !el.closest("[inert]") && !el.classList.contains("quiz-nav-back-top-hidden"));
          const first = items[0], last = items[items.length - 1];
          if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement as HTMLElement))) {
            event.preventDefault(); last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault(); first?.focus();
          }
        }}
      >
        {/* ── NAV TOP BAR ── */}
        <div className="quiz-nav-top">
          <button
            type="button"
            className={`quiz-nav-back-top${phase === "intro" ? " quiz-nav-back-top-hidden" : ""}`}
            disabled={phase === "intro"}
            onClick={handleBack}
          >
            <ArrowLeft size={14} /> Назад
          </button>
          <button
            type="button"
            className="quiz-nav-skip-top"
            ref={closeRef}
            onClick={handleClose}
          >
            <X size={14} /> Закрыть
          </button>
        </div>

        <div className="quiz-stage">
          {/* ── INTRO ── */}
          <div
            inert={phase !== "intro"}
            className={`quiz-slide${phase === "intro" ? " quiz-slide-active" : " quiz-slide-out"}`}
          >
            <AiLogoCarousel tools={tools} />
            <h3 className="quiz-intro-title">
              Подберём ИИ для вашей задачи
            </h3>
            <p className="quiz-intro-desc">
              Ответьте на несколько вопросов. Покажем редакционную подборку по задаче и бюджету.
            </p>
            <button
              type="button"
              className="header-link header-link-active quiz-start-btn"
              onClick={() => setPhase("questions")}
            >
              Подобрать
            </button>
          </div>

          {/* ── QUESTIONS ── */}
          {currentStep && (
            <div
              inert={phase !== "questions"}
              className={`quiz-slide${phase === "questions" ? " quiz-slide-active" : " quiz-slide-out"}${pulse ? " quiz-slide-pulse" : ""}`}
            >
              {step >= 1 && taskLabel && (
                <div className="quiz-category-badge">{taskLabel}</div>
              )}
              <div className="quiz-progress">
                <span className="quiz-progress-label">
                  Вопрос {step + 1} из {totalSteps}
                </span>
                <div className="quiz-progress-bar">
                  <div
                    className="quiz-progress-fill"
                    style={{
                      width: `${((step + 1) / totalSteps) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <h3 className="quiz-question" tabIndex={-1}>{currentStep.question}</h3>
              <div className="quiz-options">
                {currentStep.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="quiz-option"
                    onClick={() => handleAnswer(currentStep.id, opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── RESULTS ── */}
          <div
            inert={phase !== "results"}
            className={`quiz-slide${phase === "results" ? " quiz-slide-active" : " quiz-slide-out"}`}
          >
            <div className="quiz-results-title-row">
              <h3 className="quiz-results-title" tabIndex={-1}>
                {shortcutResults ? "Бесплатные ИИ-чаты" : "Подборка под вашу задачу"}
              </h3>
            </div>
            {!shortcutResults && <p className="quiz-intro-desc">Лимиты и цены уточняйте у сервиса; они могут зависеть от страны.</p>}
            <div className="quiz-results-grid">
              {displayResults.slice(0, 3).map((r, i) => {
                const tool =
                  toolMap.get(r.slug) ??
                  toolMap.get(
                    r.domain.toLowerCase().replace(/^www\./, ""),
                  ) ??
                  toolMap.get(r.name.toLowerCase());
                const hasPage = Boolean(tool);
                return (
                  <a
                    key={r.slug}
                    href={
                      hasPage
                        ? `/ai/${tool!.slug}`
                        : resolveOutboundUrl(r.domain, `https://${r.domain}`)
                    }
                    target={hasPage ? undefined : "_blank"}
                    rel={
                      hasPage ? undefined : "noopener noreferrer"
                    }
                    className="quiz-result-card stagger-fade-in"
                    style={{
                      animationDelay: `${0.1 + i * 0.08}s`,
                    }}
                  >
                    <div className="quiz-result-head">
                      <ProtocolIcon
                        name={r.name}
                        image={getToolImage(r)}
                        domain={r.domain}
                        size={52}
                        priority
                      />
                      <div className="quiz-result-head-text">
                        <div className="quiz-result-name">{r.name}</div>
                        <div className="quiz-result-domain">{r.domain}</div>
                      </div>
                    </div>
                    <p className="quiz-result-why">{r.why}</p>
                  </a>
                );
              })}
            </div>
            <div className="quiz-results-actions">
              <button
                type="button"
                className="quiz-action-btn quiz-action-primary"
                onClick={openCatalog}
              >
                {shortcutResults
                  ? "Посмотреть все чаты"
                  : "Открыть каталог ИИ"}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
