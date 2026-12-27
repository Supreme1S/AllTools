"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, CircleHelp, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./Playground.module.css";

const ROUNDS = [
  {
    question: "До открытия клейма 10 минут. Из нового аккаунта «команды» пришла ссылка и обещание двойного бонуса.",
    options: ["Перейти из сообщения, если у аккаунта есть галочка", "Сверить домен с сохранённым официальным сайтом", "Попросить в чате прислать скриншот клейма"],
    answer: 1,
    why: "Галочка и скриншот не подтверждают домен. Без независимой сверки это обычная ссылка из лички.",
  },
  {
    question: "В отчёте по аирдропам указано $2 010 по историческим пикам.",
    options: ["Это не выручка: так оценили полученные токены по их пикам", "Значит, владелец заработал ровно $2 010", "Обозреватель готов выплатить эту сумму"],
    answer: 0,
    why: "У разных токенов пики были в разное время. Продажи по этим ценам отчёт не подтверждает.",
  },
  {
    question: "Листинг. Цена сделала +80% тонким фитилём и через минуту вернулась к открытию.",
    options: ["Теперь шорт без риска", "Теперь лонг без риска", "Из фитиля одного сигнала мало: сначала смотрим спред и риск"],
    answer: 2,
    why: "Фитиль говорит, что цена уже ходила далеко. Он не говорит, где исполнится ордер и повторится ли вынос.",
  },
  {
    question: "В сводке по тесту: винрейт 90%. Средний выигрыш +1, средний проигрыш −12.",
    options: ["Стратегия точно прибыльна, девять выигрышей из десяти", "Ожидание −0,3 на сделку ещё до издержек", "Результат нулевой, потому что проценты суммируются"],
    answer: 1,
    why: "0,9 × 1 − 0,1 × 12 = −0,3. Винрейт без размера выигрышей и убытков ничего не гарантирует.",
  },
];

export function SignalQuiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const completed = index === ROUNDS.length;
  const round = ROUNDS[index];
  const answer = answers[index];
  const score = answers.filter((value, i) => value === ROUNDS[i].answer).length;
  const isCorrect = answer === round?.answer;
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  const reset = () => {
    moveFocus.current = true;
    setAnswers([]);
    setIndex(0);
  };

  return (
    <section className={cn("more-section", styles.quiz)}>
      <div className="more-section-head">
        <h2 className="more-section-title">Криптодетектив</h2>
        <p className="more-section-desc">Четыре ситуации: где сигнал, а где просто шум? Это игра, без кошелька и сделок.</p>
      </div>
      <div className={styles.quizCard}>
        <div className={styles.storyBar}>
          <span className={styles.badge}>{completed ? "РАЗБОР ЗАКРЫТ" : `ДЕЛО ${index + 1} / ${ROUNDS.length}`}</span>
          <span aria-live="polite">Счёт: {score}/{ROUNDS.length}</span>
        </div>
        {completed ? (
          <div className={styles.quizResult}>
            <BadgeCheck size={26} aria-hidden />
            <h3 ref={heading} tabIndex={-1}>{score === ROUNDS.length ? "Детектив. Ни одного ложного следа." : score >= 2 ? "Следователь. Есть что перепроверить." : "Стажёр. Шум быстро маскируется под сигнал."}</h3>
            <p>Разобрано верно: {score} из {ROUNDS.length}. Это результат викторины, не статистика трейдера.</p>
            <button type="button" className="more-secondary-btn" onClick={reset}><RotateCcw size={15} aria-hidden /> Сыграть заново</button>
          </div>
        ) : (
          <>
            <h3 className={styles.question} ref={heading} tabIndex={-1}>{round.question}</h3>
            <div className={styles.answers} role="group" aria-label="Варианты ответа">
              {round.options.map((option, i) => (
                <button key={option} type="button" aria-pressed={i === answer} aria-disabled={answer !== undefined}
                  className={cn(answer !== undefined && i === round.answer && styles.answerCorrect,
                    i === answer && !isCorrect && styles.answerWrong)}
                  onClick={() => answer === undefined && setAnswers((prev) => prev.length === index ? [...prev, i] : prev)}>
                  <span>{i + 1}</span>{option}
                </button>
              ))}
            </div>
            {answer !== undefined && (
              <div className={styles.feedback}>
                <p role="status"><CircleHelp size={17} aria-hidden /> <strong>{isCorrect ? "Верно. " : "Не совсем. "}</strong>{round.why}</p>
                <button type="button" className="more-secondary-btn" onClick={() => { moveFocus.current = true; setIndex(index + 1); }}>
                  {index === ROUNDS.length - 1 ? "Подвести итог" : "Следующее дело"} <ArrowRight size={15} aria-hidden />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
