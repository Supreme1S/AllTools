"use client";

import { useState, useEffect, useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

const CATEGORIES = [
  { id: "all", label: "Всё" },
  { id: "exchange", label: "Биржи" },
  { id: "defi", label: "DeFi" },
  { id: "wallet", label: "Кошельки" },
  { id: "ai", label: "ИИ" },
  { id: "token", label: "Токены" },
  { id: "airdrops", label: "Аирдропы" },
];

const TOP_100_TOKENS = [
  { name: "BTC", domain: "bitcoin.org" },
  { name: "ETH", domain: "ethereum.org" },
  { name: "USDT", domain: "tether.to" },
  { name: "BNB", domain: "bnbchain.org" },
  { name: "SOL", domain: "solana.com" },
  { name: "USDC", domain: "circle.com" },
  { name: "XRP", domain: "xrpl.org" },
  { name: "DOGE", domain: "dogecoin.com" },
  { name: "ADA", domain: "cardano.org" },
  { name: "TRX", domain: "tron.network" },
  { name: "AVAX", domain: "avax.network" },
  { name: "SHIB", domain: "shibatoken.com" },
  { name: "TON", domain: "ton.org" },
  { name: "DOT", domain: "polkadot.network" },
  { name: "LINK", domain: "chain.link" },
  { name: "WBTC", domain: "wbtc.network" },
  { name: "BCH", domain: "bitcoincash.org" },
  { name: "NEAR", domain: "near.org" },
  { name: "SUI", domain: "sui.io" },
  { name: "LTC", domain: "litecoin.org" },
  { name: "APT", domain: "aptoslabs.com" },
  { name: "UNI", domain: "uniswap.org" },
  { name: "PEPE", domain: "pepe.vip" },
  { name: "ICP", domain: "internetcomputer.org" },
  { name: "CRO", domain: "crypto.com" },
  { name: "ETC", domain: "ethereumclassic.org" },
  { name: "XLM", domain: "stellar.org" },
  { name: "HBAR", domain: "hedera.com" },
  { name: "FIL", domain: "filecoin.io" },
  { name: "ARB", domain: "arbitrum.io" },
  { name: "VET", domain: "vechain.org" },
  { name: "ATOM", domain: "cosmos.network" },
  { name: "ALGO", domain: "algorand.com" },
  { name: "GRT", domain: "thegraph.com" },
  { name: "FTM", domain: "fantom.foundation" },
  { name: "AAVE", domain: "aave.com" },
  { name: "MKR", domain: "makerdao.com" },
  { name: "RUNE", domain: "thorchain.org" },
  { name: "XMR", domain: "getmonero.org" },
  { name: "OP", domain: "optimism.io" },
  { name: "FLOW", domain: "flow.com" },
  { name: "INJ", domain: "injective.com" },
  { name: "QNT", domain: "quant.network" },
  { name: "XTZ", domain: "tezos.com" },
  { name: "RNDR", domain: "rendertoken.com" },
  { name: "IMX", domain: "immutable.com" },
  { name: "STX", domain: "stacks.co" },
  { name: "KAS", domain: "kaspa.org" },
  { name: "SEI", domain: "sei.io" },
  { name: "TIA", domain: "celestia.org" },
  { name: "EOS", domain: "eosnetwork.com" },
  { name: "THETA", domain: "thetatoken.org" },
  { name: "AXS", domain: "axieinfinity.com" },
  { name: "MNT", domain: "mantle.xyz" },
  { name: "LDO", domain: "lido.fi" },
  { name: "OKB", domain: "okx.com" },
  { name: "EGLD", domain: "multiversx.com" },
  { name: "FLR", domain: "flare.network" },
  { name: "AR", domain: "arweave.org" },
  { name: "GALA", domain: "gala.games" },
  { name: "NEO", domain: "neo.org" },
  { name: "SAND", domain: "sandbox.game" },
  { name: "ZEC", domain: "z.cash" },
  { name: "APE", domain: "apecoin.com" },
  { name: "MANA", domain: "decentraland.org" },
  { name: "DYDX", domain: "dydx.exchange" },
  { name: "HNT", domain: "helium.com" },
  { name: "CFX", domain: "confluxnetwork.org" },
  { name: "XDC", domain: "xinfin.org" },
  { name: "COMP", domain: "compound.finance" },
  { name: "TFUEL", domain: "thetatoken.org" },
  { name: "BABYDOGE", domain: "babydoge.com" },
  { name: "CHZ", domain: "chiliz.com" },
  { name: "OCEAN", domain: "oceanprotocol.com" },
  { name: "1INCH", domain: "1inch.io" },
  { name: "CRV", domain: "curve.fi" },
  { name: "SNX", domain: "synthetix.io" },
  { name: "LPT", domain: "livepeer.org" },
  { name: "GNO", domain: "gnosis.io" },
  { name: "PAXG", domain: "paxos.com" },
  { name: "HYPE", domain: "hyperliquid.xyz" },
  { name: "ZIL", domain: "zilliqa.com" },
  { name: "XEM", domain: "nem.io" },
  { name: "WOO", domain: "woo.org" },
  { name: "BICO", domain: "biconomy.io" },
  { name: "AUDIO", domain: "audius.co" },
  { name: "T", domain: "threshold.network" },
  { name: "RAY", domain: "raydium.io" },
  { name: "JUP", domain: "jup.ag" },
  { name: "PYTH", domain: "pyth.network" },
  { name: "ETHFI", domain: "ether.fi" },
  { name: "ENA", domain: "ethena.fi" },
  { name: "EIGEN", domain: "eigenlayer.xyz" },
  { name: "W", domain: "wormhole.com" },
  { name: "PENDLE", domain: "pendle.finance" },
  { name: "ZK", domain: "zksync.io" },
  { name: "ZRO", domain: "layerzero.network" },
  { name: "WLD", domain: "worldcoin.org" },
  { name: "NOT", domain: "notco.in" },
  { name: "BONK", domain: "bonkcoin.com" },
];

const AIRDROP_PROJECTS: BattleProject[] = [
  { name: "Uniswap (UNI)", domain: "ethereum", category: "airdrops" },
  { name: "1inch (1INCH)", domain: "ethereum", category: "airdrops" },
  { name: "dYdX (DYDX)", domain: "ethereum", category: "airdrops" },
  { name: "EigenLayer (EIGEN)", domain: "ethereum", category: "airdrops" },
  { name: "Jupiter (JUP)", domain: "solana", category: "airdrops" },
  { name: "Arbitrum (ARB)", domain: "arbitrum", category: "airdrops" },
  { name: "zkSync (ZK)", domain: "zksync", category: "airdrops" },
  { name: "LayerZero (ZRO)", domain: "layerzero", category: "airdrops" },
  { name: "Hyperliquid (HYPE)", domain: "hyperliquid", category: "airdrops" },
  { name: "Celestia (TIA)", domain: "cosmos", category: "airdrops" },
  { name: "Optimism (OP)", domain: "optimism", category: "airdrops" },
  { name: "StarkNet (STRK)", domain: "starknet", category: "airdrops" },
  { name: "ENS (ENS)", domain: "ethereum", category: "airdrops" },
  { name: "Wormhole (W)", domain: "solana", category: "airdrops" },
  { name: "Aptos (APT)", domain: "aptos", category: "airdrops" },
  { name: "Sui (SUI)", domain: "sui", category: "airdrops" },
  { name: "Blur (BLUR)", domain: "ethereum", category: "airdrops" },
  { name: "Jito (JTO)", domain: "solana", category: "airdrops" },
  { name: "Pyth Network (PYTH)", domain: "solana", category: "airdrops" },
  { name: "ether.fi (ETHFI)", domain: "ethereum", category: "airdrops" },
  { name: "Ethena (ENA)", domain: "ethereum", category: "airdrops" },
  { name: "Renzo (REZ)", domain: "ethereum", category: "airdrops" },
  { name: "Scroll (SCR)", domain: "scroll", category: "airdrops" },
  { name: "Magic Eden (ME)", domain: "solana", category: "airdrops" },
  { name: "Grass (GRASS)", domain: "solana", category: "airdrops" },
  { name: "Drift Protocol (DRIFT)", domain: "solana", category: "airdrops" },
  { name: "Kamino (KMNO)", domain: "solana", category: "airdrops" },
  { name: "Notcoin (NOT)", domain: "ton", category: "airdrops" },
  { name: "Berachain (BERA)", domain: "berachain", category: "airdrops" },
  { name: "Story Protocol (IP)", domain: "ethereum", category: "airdrops" },
  { name: "Solayer (LAYER)", domain: "solana", category: "airdrops" },
  { name: "Movement (MOVE)", domain: "ethereum", category: "airdrops" },
  { name: "Safe (SAFE)", domain: "ethereum", category: "airdrops" },
  { name: "Worldcoin (WLD)", domain: "optimism", category: "airdrops" },
  { name: "Gitcoin (GTC)", domain: "ethereum", category: "airdrops" },
  { name: "Sei (SEI)", domain: "cosmos", category: "airdrops" },
  { name: "Dymension (DYM)", domain: "cosmos", category: "airdrops" },
  { name: "Manta Network (MANTA)", domain: "ethereum", category: "airdrops" },
  { name: "Blast (BLAST)", domain: "ethereum", category: "airdrops" },
  { name: "Mode Network (MODE)", domain: "ethereum", category: "airdrops" },
  { name: "Aevo (AEVO)", domain: "ethereum", category: "airdrops" },
  { name: "Paraswap (PSP)", domain: "ethereum", category: "airdrops" },
  { name: "Stargate Finance (STG)", domain: "layerzero", category: "airdrops" },
  { name: "Hop Protocol (HOP)", domain: "ethereum", category: "airdrops" },
  { name: "Across Protocol (ACX)", domain: "ethereum", category: "airdrops" },
  { name: "deBridge (DBR)", domain: "solana", category: "airdrops" },
  { name: "Osmosis (OSMO)", domain: "cosmos", category: "airdrops" },
  { name: "Kaito (KAITO)", domain: "ethereum", category: "airdrops" },
  { name: "Pudgy Penguins (PENGU)", domain: "solana", category: "airdrops" },
  { name: "Hamster Kombat (HMSTR)", domain: "ton", category: "airdrops" },
  { name: "LooksRare (LOOKS)", domain: "ethereum", category: "airdrops" },
  { name: "X2Y2 (X2Y2)", domain: "ethereum", category: "airdrops" },
  { name: "Sanctum (CLOUD)", domain: "solana", category: "airdrops" },
  { name: "Tensor (TNSR)", domain: "solana", category: "airdrops" },
  { name: "Parcl (PRCL)", domain: "solana", category: "airdrops" },
  { name: "Puffer Finance (PUFFER)", domain: "ethereum", category: "airdrops" },
  { name: "Swell (SWELL)", domain: "ethereum", category: "airdrops" },
  { name: "Space ID (ID)", domain: "bsc", category: "airdrops" },
  { name: "ZetaChain (ZETA)", domain: "cosmos", category: "airdrops" },
  { name: "AltLayer (ALT)", domain: "ethereum", category: "airdrops" },
  { name: "Friend.tech (FRIEND)", domain: "base", category: "airdrops" },
  { name: "Nillion (NIL)", domain: "ethereum", category: "airdrops" },
  { name: "Initia (INIT)", domain: "cosmos", category: "airdrops" },
  { name: "CoW Swap (COW)", domain: "ethereum", category: "airdrops" },
  { name: "Convex Finance (CVX)", domain: "ethereum", category: "airdrops" },
  { name: "Aura Finance (AURA)", domain: "ethereum", category: "airdrops" },
  { name: "PolyMarket (POLY)", domain: "polygon", category: "airdrops" },
  { name: "MetaMask (MASK)", domain: "ethereum", category: "airdrops" },
  { name: "BONK (BONK)", domain: "solana", category: "airdrops" },
  { name: "Wen (WEN)", domain: "solana", category: "airdrops" },
];

interface BattleProject {
  name: string;
  domain: string;
  category: string;
  icon?: string;
  image?: string | null;
}

const EXCLUDED_ALL = ["Инструменты", "Сервисы", "Web3"];

/**
 * Сколько участников попадает в сетку.
 *
 * Раньше в битву заходил весь пул — 449 проектов, то есть 448 кликов до конца.
 * До финала не доходил никто, и результата не оставалось. Теперь это турнир
 * на выбывание с фиксированной длиной: 16 участников — 15 боёв и настоящий финал.
 */
const BRACKET_SIZES = [16, 8, 4] as const;

/** Названия раундов от финала к началу — берём столько, сколько нужно сетке. */
const ROUND_NAMES = ["Финал", "Полуфинал", "Четвертьфинал", "1/8 финала"];

const HALL_KEY = "alltools:battle:hall";
const HALL_LIMIT = 5;

interface Fight {
  winner: BattleProject;
  loser: BattleProject;
  round: number;
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function roundLabel(participants: number): string {
  const rounds = Math.log2(participants);
  return ROUND_NAMES[rounds - 1] ?? `1/${participants / 2} финала`;
}

function readHall(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(HALL_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [name, count] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof count === "number" && Number.isFinite(count) && count > 0) out[name] = count;
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Зал славы читается из localStorage, которого нет на сервере, поэтому он живёт
 * внешним стором: на пререндере отдаём пустой снимок, а после гидратации React
 * сам перечитает настоящий. Так обходимся без setState в эффекте.
 */
const HALL_EMPTY: Record<string, number> = {};
const hallListeners = new Set<() => void>();
let hallCache: Record<string, number> | null = null;

function hallSnapshot(): Record<string, number> {
  if (hallCache === null) hallCache = readHall();
  return hallCache;
}

function subscribeHall(onChange: () => void) {
  hallListeners.add(onChange);
  return () => {
    hallListeners.delete(onChange);
  };
}

function recordChampion(name: string) {
  const current = hallSnapshot();
  hallCache = { ...current, [name]: (current[name] ?? 0) + 1 };
  try {
    window.localStorage.setItem(HALL_KEY, JSON.stringify(hallCache));
  } catch {
    /* приватный режим — зал славы просто не сохранится */
  }
  for (const listener of hallListeners) listener();
}

function BattleIcon({ project }: { project: BattleProject | null }) {
  if (!project) return null;
  const src = project.image || (project.domain.includes(".")
    ? `https://www.google.com/s2/favicons?domain=${project.domain}&sz=64`
    : null);
  return (
    <div className="battle-card-icon">
      {src ? (
        <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      ) : project.icon ? (
        <span className="battle-card-emoji">{project.icon}</span>
      ) : (
        <span className="battle-card-initials">{project.name.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  );
}

export function ProjectBattle({ tools }: { tools: Service[] }) {
  const [category, setCategory] = useState("all");
  /** Участники текущего раунда. */
  const [queue, setQueue] = useState<BattleProject[]>([]);
  /** Победители текущего раунда — станут очередью следующего. */
  const [nextRound, setNextRound] = useState<BattleProject[]>([]);
  /** Индекс левого участника текущей пары внутри очереди. */
  const [cursor, setCursor] = useState(0);
  const [fights, setFights] = useState<Fight[]>([]);
  const [champion, setChampion] = useState<BattleProject | null>(null);
  const [winnerSide, setWinnerSide] = useState<"left" | "right" | null>(null);
  const [bracketSize, setBracketSize] = useState(0);
  const hall = useSyncExternalStore(subscribeHall, hallSnapshot, () => HALL_EMPTY);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const pool = useMemo((): BattleProject[] => {
    if (category === "token") return TOP_100_TOKENS.map((t) => ({ ...t, category: "token" }));
    if (category === "airdrops") {
      return AIRDROP_PROJECTS;
    }
    let filtered = tools;
    if (category === "all") {
      filtered = tools.filter((t) => !EXCLUDED_ALL.some((x) => t.category.includes(x)));
    } else {
      filtered = tools.filter((t) => {
        const c = t.category.toLowerCase();
        if (category === "exchange") return c.includes("биржи") || c.includes("cex") || c.includes("dex");
        if (category === "defi") return c.includes("defi");
        if (category === "wallet") return c.includes("кошел");
        if (category === "ai") return c.includes("нейросет") || c.includes("нейросети");
        return false;
      });
    }
    return filtered.map((t) => ({ name: t.name, domain: t.domain, category: t.category, image: t.image }));
  }, [tools, category]);

  /** Собирает новую сетку из случайной выборки пула. */
  const startTournament = useCallback(() => {
    clearTimeout(advanceTimer.current);
    const size = BRACKET_SIZES.find((s) => pool.length >= s) ?? 0;
    setBracketSize(size);
    setQueue(size ? shuffle(pool).slice(0, size) : []);
    setNextRound([]);
    setCursor(0);
    setFights([]);
    setChampion(null);
    setWinnerSide(null);
  }, [pool]);

  useEffect(() => {
    startTournament();
  }, [startTournament]);

  // Таймер продвижения сетки живёт дольше рендера — гасим его при размонтировании,
  // иначе смена категории посреди анимации дописывала бой в уже сброшенный турнир.
  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const left = queue[cursor] ?? null;
  const right = queue[cursor + 1] ?? null;
  const totalFights = bracketSize > 0 ? bracketSize - 1 : 0;
  const done = fights.length;

  const vote = (side: "left" | "right") => {
    if (winnerSide || !left || !right || champion) return;
    const winner = side === "left" ? left : right;
    const loser = side === "left" ? right : left;
    setWinnerSide(side);
    setFights((prev) => [...prev, { winner, loser, round: queue.length }]);

    const advanceDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    advanceTimer.current = setTimeout(() => {
      const winners = [...nextRound, winner];
      const nextCursor = cursor + 2;

      if (nextCursor < queue.length) {
        // Раунд продолжается — следующая пара.
        setNextRound(winners);
        setCursor(nextCursor);
      } else if (winners.length === 1) {
        // Сетка сыграна.
        setChampion(winners[0]!);
        recordChampion(winners[0]!.name);
      } else {
        // Раунд закрыт — победители идут дальше.
        setQueue(winners);
        setNextRound([]);
        setCursor(0);
      }
      setWinnerSide(null);
    }, advanceDelay);
  };

  const topHall = useMemo(
    () => Object.entries(hall).sort((a, b) => b[1] - a[1]).slice(0, HALL_LIMIT),
    [hall],
  );

  const championPath = useMemo(
    () => (champion ? fights.filter((f) => f.winner.name === champion.name) : []),
    [fights, champion],
  );

  const isAirdrop = category === "airdrops";

  const tabs = (
    <div className="tab-bar more-battle-tabs" role="group" aria-label="Категории турнира">
      {CATEGORIES.map((cat) => (
        <button key={cat.id} type="button" aria-pressed={category === cat.id} className={cn("tab", category === cat.id && "tab-active")}
          onClick={() => setCategory(cat.id)}>
          {cat.label}
        </button>
      ))}
    </div>
  );

  if (bracketSize === 0) {
    return (
      <section className="more-section">
        <div className="more-section-head">
          <h2 className="more-section-title">Битва проектов</h2>
          <p className="more-section-desc">Недостаточно проектов в этой категории</p>
        </div>
        {tabs}
      </section>
    );
  }

  return (
    <section className="more-section">
      <div className="more-section-head">
        <h2 className="more-section-title">Битва проектов</h2>
        <p className="more-section-desc">
          Турнир на выбывание: {bracketSize} участников, {totalFights} боёв, один чемпион
        </p>
      </div>

      {tabs}

      {champion ? (
        <div className="battle-final">
          <div className="battle-champion">
            <span className="battle-champion-crown" aria-hidden>👑</span>
            <BattleIcon project={isAirdrop ? null : champion} />
            <span className="battle-champion-name">{champion.name}</span>
            <span className="battle-champion-sub">чемпион турнира</span>
          </div>

          <ol className="battle-path">
            {championPath.map((f) => (
              <li key={`${f.round}-${f.loser.name}`} className="battle-path-row">
                <span className="battle-path-round">{roundLabel(f.round)}</span>
                <span className="battle-path-loser">{f.loser.name}</span>
              </li>
            ))}
          </ol>

          <button type="button" className="battle-restart" onClick={startTournament}>
            Ещё турнир
          </button>
        </div>
      ) : (
        <>
          <div className="battle-progress">
            <div className="battle-progress-head">
              <span className="battle-round">{roundLabel(queue.length)}</span>
              <span className="battle-counter">
                Бой {Math.min(done + (winnerSide ? 0 : 1), totalFights)} из {totalFights}
              </span>
            </div>
            <div className="battle-progress-track" role="progressbar" aria-label="Завершённые бои" aria-valuenow={done} aria-valuemax={totalFights}>
              <div className="battle-progress-fill" style={{ width: `${(done / totalFights) * 100}%` }} />
            </div>
          </div>

          {/* Ключ — сама пара, а не номер боя: номер растёт сразу по клику,
              и арена пересобиралась бы, обрывая анимацию победителя. */}
          <div key={`${queue.length}-${cursor}`} className={cn("battle-arena", isAirdrop && "battle-arena-airdrops")}>
            <button type="button"
              className={cn("battle-card", isAirdrop && "battle-card-airdrop",
                winnerSide === "left" && "battle-card-winner",
                winnerSide === "right" && "battle-card-fade")}
              onClick={() => vote("left")} disabled={winnerSide !== null}>
              {!isAirdrop && <BattleIcon project={left} />}
              <span className={cn("battle-card-name", isAirdrop && "battle-card-name-airdrop")}>{left?.name ?? "—"}</span>
              <span className="battle-card-domain">{left?.domain ?? ""}</span>
            </button>
            <div className="battle-vs"><span>VS</span></div>
            <button type="button"
              className={cn("battle-card", isAirdrop && "battle-card-airdrop",
                winnerSide === "right" && "battle-card-winner",
                winnerSide === "left" && "battle-card-fade")}
              onClick={() => vote("right")} disabled={winnerSide !== null}>
              {!isAirdrop && <BattleIcon project={right} />}
              <span className={cn("battle-card-name", isAirdrop && "battle-card-name-airdrop")}>{right?.name ?? "—"}</span>
              <span className="battle-card-domain">{right?.domain ?? ""}</span>
            </button>
          </div>
        </>
      )}

      {topHall.length > 0 && (
        <div className="battle-hall">
          <span className="battle-hall-title">Ваш зал славы</span>
          <ul className="battle-hall-list">
            {topHall.map(([name, wins]) => (
              <li key={name} className="battle-hall-row">
                <span className="battle-hall-name">{name}</span>
                <span className="battle-hall-wins">{wins}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
