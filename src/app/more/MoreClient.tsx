"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Sword, Gift, Calculator, Newspaper } from "lucide-react";
import { TradingCalc } from "@/components/more/TradingCalc";
import { ProjectBattle } from "@/components/more/ProjectBattle";
import { CryptoNews } from "@/components/more/CryptoNews";
import { AirdropChecker } from "@/components/more/AirdropChecker";
import styles from "@/components/more/Playground.module.css";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

type TileId = "battle" | "drops" | "calc" | "news" | null;

const BATTLE_TILES = [
  {
    id: "battle" as const,
    icon: Sword,
    title: "Битва",
    subtitle: "Турнир на выбывание: голосуйте и выберите чемпиона.",
    cardClass: "hub-card-battle",
    cardDelay: "0.2s",
  },
  {
    id: "drops" as const,
    icon: Gift,
    title: "История аирдропов",
    subtitle: "История раздач токенов по публичному адресу EVM-кошелька.",
    cardClass: "hub-card-drops",
    cardDelay: "0.32s",
  },
  {
    id: "calc" as const,
    icon: Calculator,
    title: "Калькулятор",
    subtitle: "Торговый калькулятор: риск, доля прибыльных сделок и доходность.",
    cardClass: "hub-card-calc",
    cardDelay: "0.42s",
  },
  {
    id: "news" as const,
    icon: Newspaper,
    title: "Новости",
    subtitle: "Лента русскоязычных криптоизданий.",
    cardClass: "hub-card-news",
    cardDelay: "0.52s",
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
      </div>
    </div>
  );
}

export function MoreClient({ tools }: { tools: Service[] }) {
  const [activeTile, setActiveTile] = useState<TileId>(null);
  const tiles = BATTLE_TILES;
  const shownTile = activeTile;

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
