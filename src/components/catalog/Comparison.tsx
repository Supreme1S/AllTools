"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ComparisonItem } from "@/lib/catalog/comparison";
import styles from "./Comparison.module.css";

const fields = [
  ["category", "Категория"], ["status", "Статус"], ["summary", "Для чего"],
  ["level", "Уровень аккаунта"], ["maker", "Спот · мейкер"], ["taker", "Спот · тейкер"],
  ["networks", "Примеры сетей"], ["models", "Модели и возможности"], ["plan", "Тариф для пользователя"],
  ["api", "API и кредиты"], ["region", "Страны и аккаунты"],
  ["scenario", "Сценарий"], ["feature", "Особенности"], ["check", "Перед выбором"],
  ["tier", "Тир AllTools"], ["reason", "Почему этот тир"],
] as const;

export function Comparison({ ids, close }: { ids: string; close: () => void }) {
  const [items, setItems] = useState<ComparisonItem[] | null>(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let active = true;
    fetch("/api/comparison?ids=" + encodeURIComponent(ids), { signal: controller.signal })
      .then((r) => r.ok ? r.json() : [])
      .then((data: ComparisonItem[]) => { if (active) setItems(data); })
      .catch(() => { if (active) setItems([]); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [ids, attempt]);

  if (!items) return <p role="status">Загружаем данные…</p>;
  if (items.length !== ids.split(",").length) return <div role="alert">
    Не удалось загрузить все карточки. <button type="button" className="tab" onClick={() => { setItems(null); retry(attempt + 1); }}>Повторить</button>
  </div>;
  const mixed = new Set(items.map((item) => item.category)).size > 1;
  const rows = fields.filter(([key]) => items.some((item) => item[key]) &&
    !(mixed && (key === "tier" || key === "reason")));
  return <>
    <div className={styles.notes}>
      {mixed && <p>Разные категории. Тиры можно сопоставить только внутри одной категории.</p>}
      {items.some((s) => s.maker) && <p>Базовые спотовые комиссии на 28.12.2026 без скидок. Ставка зависит от региона, пары и уровня аккаунта.</p>}
      {items.some((s) => s.networks) && <p>Список сетей неполный. Проверьте нужную сеть по ссылке внизу.</p>}
      {items.some((s) => s.plan) && <p>Цены для США, если не указано иное. Лимиты и доступность зависят от аккаунта.</p>}
      {!mixed && items.some((s) => s.tier) && <p>Тир отражает мнение AllTools и не гарантирует безопасность.</p>}
    </div>
    <div className={styles.matrix} data-count={items.length}>
      <div className={styles.names}>
        {items.map((s) => <Link key={s.slug} href={s.href} onClick={close}>{s.name}<small>{s.domain}</small></Link>)}
      </div>
      {rows.map(([key, label]) => <section key={key} className={styles.row}>
        <h3>{label}</h3>
        {items.map((s) => <p key={s.slug}><strong>{s.name}</strong>{s[key] || <span>Нет данных</span>}</p>)}
      </section>)}
      <section className={styles.row}>
        <h3>Карточки и источники</h3>
        {items.map((s) => <p key={s.slug}>
          <Link href={s.href} onClick={close}>{s.name}</Link>
          {s.sources.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}
        </p>)}
      </section>
    </div>
  </>;
}
