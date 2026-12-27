"use client";

import { SearchField } from "@/components/search/SearchField";
import { filterSearch } from "@/lib/search";
import { useState, useCallback, useEffect, useRef } from "react";
import { Sword, Gift, Calculator, Newspaper, Fingerprint } from "lucide-react";
import { TradingCalc } from "@/components/more/TradingCalc";
import { ProjectBattle } from "@/components/more/ProjectBattle";
import { CryptoNews } from "@/components/more/CryptoNews";
import { AirdropChecker } from "@/components/more/AirdropChecker";
import { SignalQuiz } from "@/components/more/SignalQuiz";
import styles from "@/components/more/Playground.module.css";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

type TileId = "battle" | "drops" | "calc" | "news" | "quiz" | null;

const BATTLE_TILES = [
  {
    id: "battle" as const,
    icon: Sword,
    title: "Битва",
    subtitle: "Турнир на выбывание: голосуйте и выберите чемпиона.",
    keywords: "батл соревнование голосование сравнить проекты",
    cardClass: "hub-card-battle",
    cardDelay: "0.2s",
  },
  {
    id: "drops" as const,
    icon: Gift,
    title: "История аирдропов",
    subtitle: "История раздач токенов по публичному адресу EVM-кошелька.",
    keywords: "airdrop дроп раздача кошелек публичный адрес чекер демо wrapped",
    cardClass: "hub-card-drops",
    cardDelay: "0.32s",
  },
  {
    id: "calc" as const,
    icon: Calculator,
    title: "Калькулятор",
    subtitle: "Торговый калькулятор: риск, доля прибыльных сделок и доходность.",
    keywords: "расчёт сделки rr p&l pnl профит депозит матожидание",
    cardClass: "hub-card-calc",
    cardDelay: "0.42s",
  },
  {
    id: "news" as const,
    icon: Newspaper,
    title: "Новости",
    subtitle: "Лента русскоязычных криптоизданий.",
    keywords: "рынок пресс релиз forklog incrypted beincrypto happycoin rss",
    cardClass: "hub-card-news",
    cardDelay: "0.52s",
  },
  {
    id: "quiz" as const,
    icon: Fingerprint,
    title: "Криптодетектив",
    subtitle: "Четыре дела: отличи сигнал от шума и проверь свою криптонасмотренность.",
    keywords: "квиз тест викторина игра криптан мошенники скам риск детектив",
    cardClass: styles.playTile,
    cardDelay: "0.15s",
  },
];

function MoreHubTile({
  tile,
  isActive,
  onClick,
}: {
  tile: (typeof BATTLE_TILES)[0];
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      id={`more-tile-${tile.id}`}
      aria-expanded={isActive}
      aria-controls="more-selected-tool"
      className={cn("hub-card", tile.cardClass, isActive && "hub-card-active")}
      onClick={onClick}
      style={{ width: "100%", textAlign: "left" }}
    >
      <span className="hub-arrow">
        <tile.icon size={20} strokeWidth={2.2} aria-hidden />
      </span>

      <div className="hub-card-body">
        <div className="hub-card-body-line" />
        <p className="hub-card-desc">{tile.subtitle}</p>
      </div>

      <div className="hub-label-wrap">
        <div className="hub-label hub-label-extras">
          <span className="hub-word-clip">
            <span
              className="hub-word"
              style={{ animationDelay: tile.cardDelay }}
            >
              {tile.title}
            </span>
          </span>
        </div>
        <div
          className={cn("hub-label-fill", "hub-label-extras", isActive && "hub-label-fill-active")}
          aria-hidden="true"
        >
          <span className="hub-word-clip">
            <span className="hub-word" style={{ visibility: "hidden" }}>
              {tile.title}
            </span>
          </span>
        </div>
      </div>
    </button>
  );
}

function RevealSection({ id, tools }: { id: TileId; tools: Service[] }) {
  return (
    <div className="more-reveal" key={id}>
      <div className="more-reveal-inner">
        {id === "battle" && <ProjectBattle tools={tools} />}
        {id === "drops" && <AirdropChecker />}
        {id === "calc" && <TradingCalc />}
        {id === "news" && <CryptoNews />}
        {id === "quiz" && <SignalQuiz />}
      </div>
    </div>
  );
}

export function MoreClient({ tools }: { tools: Service[] }) {
  const [activeTile, setActiveTile] = useState<TileId>(null);
  const [search, setSearch] = useState("");
  const tiles = filterSearch(BATTLE_TILES, search, (tile) => tile.title, (tile) => [tile.subtitle, tile.keywords]);
  const shownTile = tiles.some((tile) => tile.id === activeTile) ? activeTile : null;

  const region = useRef<HTMLDivElement>(null);
  const jumpRequested = useRef(false);
  const openTile = useCallback((id: TileId) => {
    jumpRequested.current = id !== null;
    setActiveTile(id);
  }, []);

  useEffect(() => {
    if (!shownTile || !jumpRequested.current || !region.current) return;
    jumpRequested.current = false;
    region.current.focus({ preventScroll: true });
    region.current.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [shownTile]);

  return (
    <div className="page-wrap">
      <h1 className="page-title">Ещё</h1>

      <div className="section-search">
        <SearchField value={search} onChange={setSearch}
          onSubmit={() => { if (tiles.length === 1) openTile(tiles[0].id); }}
          ariaLabel="Поиск инструментов во вкладке Ещё" phrases={["аирдроп", "криптодетектив", "новости"]} />
      </div>
      {search.trim() && <p className="section-search-summary" role="status">Найдено инструментов: {tiles.length}</p>}
      {tiles.length === 0 && <p className="catalog-empty">В этой вкладке нет такого инструмента.</p>}
      <div className={cn("hub-grid more-hub-grid", styles.tileRows)}>
        {Array.from({ length: Math.ceil(tiles.length / 2) }, (_, row) => (
          <div key={row} className={cn("hub-row", row === 0 ? "hub-row-top" : "hub-row-bottom")}>
            {tiles.slice(row * 2, row * 2 + 2).map((tile) => (
              <MoreHubTile
                key={tile.id}
                tile={tile}
                isActive={shownTile === tile.id}
                onClick={() => openTile(shownTile === tile.id ? null : tile.id)}
              />
            ))}
          </div>
        ))}
      </div>

      <div id="more-selected-tool" hidden={!shownTile} role="region" ref={region}
        tabIndex={-1} className={styles.resultAnchor} aria-labelledby={shownTile ? `more-tile-${shownTile}` : undefined}>
        {shownTile && <RevealSection key={shownTile} id={shownTile} tools={tools} />}
      </div>
    </div>
  );
}
