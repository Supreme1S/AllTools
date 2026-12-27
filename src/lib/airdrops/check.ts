/**
 * Разбор кошелька по аирдропам.
 *
 * Что мы честно умеем: увидеть, приходил ли токен раздачи на адрес, когда
 * и сколько, лежит ли он там до сих пор, и сколько это стоило на пике.
 *
 * Чего мы не умеем и не выдумываем: места в глобальном рейтинге вроде
 * «#28 114 из 9 923 126». Для такого нужна база всех получателей каждой
 * раздачи, и без неё цифра была бы просто нарисованной.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { EVM_CHAINS, getChain, type EvmChain } from "./chains";
import { fetchTokenTransfers, type TokenTransfer } from "./transfers";
import { getDailyPrices, priceOnDay } from "./prices";
import { isDistributor } from "./distributor";

export interface AirdropRecord {
  id: string;
  name: string;
  token: string;
  date: string;
  chain: string;
  minAmount: number;
  /**
   * Даты последующих волн. Многие программы раздавали не один раз:
   * у Optimism пять раундов за три года, и без этих дат всё, кроме
   * первого, выпадало из окна и терялось.
   */
  waves?: string[];
  athPrice: number;
  /** Цена токена в день раздачи — вторая опора отчёта рядом с пиком. */
  dropPrice?: number | null;
  contract?: string;
}

/** Как классифицирован приход токена. */
export type HitKind = "candidate" | "demo";

/** Один приход раздачи: раздачи часто выдают частями с разницей в месяцы. */
export interface Tranche {
  receivedAt: string;
  amount: number;
  /** Цена закрытия того дня. null — пары на бирже нет. */
  price: number | null;
  /** Стоимость этого транша в день получения. */
  value: number | null;
}

export interface AirdropHit {
  id: string;
  name: string;
  token: string;
  /** Номер волны, начиная с первой. У однократных раздач всегда 1. */
  wave: number;
  /** Сколько волн у этой программы всего. */
  waveCount: number;
  chain: string;
  chainTitle: string;
  /** Дата раздачи из справочника. */
  airdropDate: string;
  /** Когда токен впервые пришёл на адрес. */
  receivedAt: string;
  amount: number;
  /** Сколько приходов сложено — раздачи часто выдают частями. */
  transfers: number;
  /** Пришло того же токена уже вне окна раздачи: покупки, бриджи, переводы. */
  laterAmount: number;
  /** Каждый приход отдельно: сколько, когда и по какой цене того дня. */
  tranches: Tranche[];
  /** Стоимость полученного по историческому максимуму цены. */
  valueAtHigh: number;
  /**
   * Стоимость на моменты получения: сумма траншей, каждый по цене своего дня.
   * null — цен не нашлось ни на один транш.
   */
  valueAtDrop: number | null;
  athPrice: number;
  /** Какие из проверяемых кошельков получили эту раздачу. */
  wallets: string[];
  /** Держит ли адрес токен сейчас. */
  stillHolding: boolean;
  kind: HitKind;
  txHash: string;
}

export interface MissedAirdrop {
  id: string;
  name: string;
  token: string;
  chain: string;
  chainTitle: string;
  airdropDate: string;
  /**
   * Минимальная доля этой раздачи в токенах — справочная величина.
   *
   * Раньше тут лежали доллары (minAmount × пик цены), и в интерфейсе они
   * стояли рядом с раздачей, которую кошелёк не получал. Читалось это как
   * «вы потеряли $17 968», хотя адрес мог вообще не подходить под условия.
   * Денег, которых не было, мы не показываем.
   */
  minAmount: number;
}

/** Токен раздачи на кошельке есть, но пришёл он не в раздачу. */
export interface LaterOnly {
  id: string;
  name: string;
  token: string;
  chainTitle: string;
  airdropDate: string;
  amount: number;
  receivedAt: string;
}

export interface WalletReport {
  wallets: string[];
  /** Сколько раздач вообще проверено. */
  checked: number;
  hits: AirdropHit[];
  missed: MissedAirdrop[];
  /** Раздачи, чей токен появился на кошельке уже после окна раздачи. */
  laterOnly: LaterOnly[];
  totalValueAtHigh: number;
  /** Сумма по ценам на даты раздач; раздачи без известной цены в неё не входят. */
  totalValueAtDrop: number;
  /** Для скольких раздач цена на дату известна — чтобы сумму можно было честно подписать. */
  pricedAtDrop: number;
  chains: string[];
  /** Сети, которые не удалось прочитать — чтобы не выдавать пробел за ноль. */
  skippedChains: string[];
  /** A network is read only if every requested address responded without pagination cap. */
  readChains: string[];
  limitedChains: string[];
  /** Записи каталога вне покрытия: без контракта, на другой сети или в непрочитанной истории. */
  unsupportedCount: number;
  excludedTokens?: string[];
  unavailableCampaigns?: string[];
  checkedAt: string;
}

/**
 * Окно, внутри которого приход токена считаем клеймом.
 *
 * Было 400 дней, и это оказалось слишком широко: на кошельке-трейдере ZRO
 * так набирал 56 657 токенов вместо 202.5, потому что в счёт шли бриджи
 * спустя полгода и год. Настоящий клейм пришёл ровно в день раздачи, и с
 * узким окном сумма сходится с эталоном (202.5 × $7.47 = $1 513).
 *
 * Раздачи с растянутой выдачей (AEVO раздавал еженедельно почти три месяца)
 * при этом недосчитываются — без справочника контрактов-раздатчиков точнее
 * не получится, и лучше недобрать, чем показать сумму, завышенную в 200 раз.
 */
const CLAIM_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * Приход дешевле доллара по пиковой цене считаем пылью.
 *
 * На кошельки постоянно сыплются мелкие остатки и спам: 0.000009 OP за
 * ноль долларов ничем не отличается от раздачи по данным цепочки, но на
 * графике даёт пустой столбик, а в счётчике приходов — лишнюю единицу.
 */
const DUST_VALUE_USD = 1;

const BALANCE_OF = "0x70a08231";

export function isEvmAddress(value: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(value.trim());
}

let cachedAirdrops: AirdropRecord[] | null = null;

export async function loadAirdrops(): Promise<AirdropRecord[]> {
  if (cachedAirdrops) return cachedAirdrops;
  const file = path.join(process.cwd(), "data", "airdrops.json");
  const parsed: unknown = JSON.parse(await fs.readFile(file, "utf-8"));
  cachedAirdrops = Array.isArray(parsed) ? (parsed as AirdropRecord[]) : [];
  return cachedAirdrops;
}

function toAmount(value: bigint, decimals: number): number {
  const base = 10n ** BigInt(Math.max(0, Math.min(decimals, 36)));
  const whole = Number(value / base);
  const fraction = Number(value % base) / Number(base);
  return whole + fraction;
}

async function rpcCall(chain: EvmChain, method: string, params: unknown[]): Promise<string | null> {
  for (const url of chain.rpc) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      const data: unknown = await response.json();
      const result = (data as { result?: unknown }).result;
      if (typeof result === "string") return result;
    } catch {
      continue;
    }
  }
  return null;
}

/** Лежит ли токен на адресе сейчас. Ошибку читаем как «не знаем» → false. */
async function holdsToken(chain: EvmChain, contract: string, address: string): Promise<boolean> {
  const data = BALANCE_OF + address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  const result = await rpcCall(chain, "eth_call", [{ to: contract, data }, "latest"]);
  if (!result || result === "0x") return false;
  try {
    return BigInt(result) > 0n;
  } catch {
    return false;
  }
}

/** Все приходы одного токена на кошельки в одной сети. */
interface Receipts {
  chain: EvmChain;
  transfers: TokenTransfer[];
  /** Кто из проверяемых кошельков получил токен. */
  wallets: Set<string>;
}

/**
 * Приходы токенов: контракт → по каждой сети отдельно.
 *
 * Раскладка именно по сетям принципиальна. У многих токенов адрес контракта
 * одинаков во всех сетях (у ZRO он один на Ethereum, Arbitrum, Base и BSC),
 * и если складывать их вместе, то перевод токена между сетями считается
 * дважды: на кошельке-трейдере ZRO так вырастал со 179 штук до 56 666.
 *
 * При сопоставлении проверяем цепочку, даже если в справочнике сеть устарела.
 */
function indexReceipts(
  perChain: { chain: EvmChain; wallet: string; transfers: TokenTransfer[] }[],
  wallets: string[],
): Map<string, Receipts[]> {
  const own = new Set(wallets);
  const index = new Map<string, Receipts[]>();

  for (const { chain, wallet, transfers } of perChain) {
    for (const transfer of transfers) {
      if (transfer.to !== wallet) continue;
      // Переводы на ноль токенов рассылают спамеры и контракты-обёртки.
      // Без этой отсечки ARB на кошельке Виталика показывался как «получен, 0 штук».
      if (transfer.value === 0n) continue;
      // Перекладывание между своими же кошельками — не раздача.
      if (own.has(transfer.from)) continue;

      const perContract = index.get(transfer.contract) ?? [];
      let entry = perContract.find((e) => e.chain.id === chain.id);
      if (!entry) {
        entry = { chain, transfers: [], wallets: new Set<string>() };
        perContract.push(entry);
        index.set(transfer.contract, perContract);
      }
      entry.transfers.push(transfer);
      entry.wallets.add(wallet);
    }
  }

  return index;
}

/** Сколько кошельков разрешаем проверить за один заход. */
export const MAX_WALLETS = 5;

export async function buildWalletReport(addresses: string[]): Promise<WalletReport> {
  const wallets = [...new Set(addresses.map((a) => a.trim().toLowerCase()))].slice(0, MAX_WALLETS);
  const etherscanKey = process.env.ETHERSCAN_API_KEY?.trim() || null;
  const airdrops = await loadAirdrops();

  // Читаем каждую пару «сеть + кошелёк» один раз, а не по разу на токен.
  const readableChains = EVM_CHAINS.filter((c) => c.blockscout !== null || etherscanKey);
  const jobs = readableChains.flatMap((chain) => wallets.map((wallet) => ({ chain, wallet })));
  const perChain = await Promise.all(
    jobs.map(async ({ chain, wallet }) => ({
      chain,
      wallet,
      ...(await fetchTokenTransfers(chain, wallet, etherscanKey)),
    })),
  );

  // Successful empty histories and failed sources are different; neither is a claim check.
  // For a group of addresses one failed or truncated response makes that network partial.
  const liveChains = perChain.filter(({ status }) => status !== "unavailable");
  const liveChainIds = new Set(liveChains.map(({ chain }) => chain.id));
  const readChains = readableChains.filter((chain) =>
    perChain.filter((row) => row.chain.id === chain.id).every((row) => row.status === "read"),
  ).map((chain) => chain.title);
  const skippedChains = EVM_CHAINS.filter((chain) => !liveChainIds.has(chain.id)).map((chain) => chain.title);
  const limitedChains = readableChains.filter((chain) =>
    liveChainIds.has(chain.id) && !readChains.includes(chain.title),
  ).map((chain) => chain.title);

  const receiptsByContract = indexReceipts(liveChains, wallets);

  const hits: AirdropHit[] = [];
  const missed: MissedAirdrop[] = [];
  const laterOnly: LaterOnly[] = [];
  const holdingChecks: { hit: AirdropHit; chain: EvmChain; contract: string }[] = [];
  const unavailableCampaigns: string[] = [];
  let checked = 0;

  // A date match alone is insufficient. Probe senders even inside a known wave.
  const excluded = new Set<string>();
  const senderProbe = new Map<string, { chain: EvmChain; contract: string; sender: string; amount: number }>();

  for (const drop of airdrops) {
    if (!drop.contract) continue;
    const entries = receiptsByContract.get(drop.contract.toLowerCase())?.filter((e) => e.chain.id === drop.chain);
    if (!entries) continue;

    for (const entry of entries) {
      for (const transfer of entry.transfers) {
        if (!entry.chain.blockscout || !transfer.timestamp) continue;
        const key = `${entry.chain.id}:${drop.contract.toLowerCase()}:${transfer.from}`;
        // Взвешиваем по деньгам, а не по числу токенов: 225 OP стоят
        // дороже 6 500 ZK, и сортировка по штукам выкидывала волны OP
        // из очереди на проверку.
        const value = toAmount(transfer.value, transfer.decimals) * drop.athPrice;
        const seen = senderProbe.get(key);
        if (seen) seen.amount += value;
        else senderProbe.set(key, { chain: entry.chain, contract: drop.contract, sender: transfer.from, amount: value });
      }
    }
  }

  // Ограничиваем число проверок: отчёт не должен превращаться в обход
  // обозревателя по всем адресам. Берём самые крупные приходы.
  const MAX_SENDER_PROBES = 18;
  const probes = [...senderProbe.entries()]
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, MAX_SENDER_PROBES);

  const distributors = new Set<string>();
  await Promise.all(
    probes.map(async ([key, probe]) => {
      if (await isDistributor(probe.chain, probe.contract, probe.sender)) distributors.add(key);
    }),
  );

  for (const drop of airdrops) {
    if (!drop.contract) {
      unavailableCampaigns.push(drop.name);
      continue;
    }

    const receipts = receiptsByContract.get(drop.contract.toLowerCase())?.filter((e) => e.chain.id === drop.chain);
    const perChainReceipts = receipts?.map((entry) => {
      const transfers = entry.transfers.filter((tx) =>
        tx.timestamp > 0 && distributors.has(`${entry.chain.id}:${tx.contract}:${tx.from}`));
      return { chain: entry.chain, transfers, wallets: new Set(transfers.map((tx) => tx.to)) };
    }).filter((entry) => entry.transfers.length > 0);
    if (receipts?.length && !perChainReceipts?.length) excluded.add(drop.name);

    if (!perChainReceipts || perChainReceipts.length === 0) {
      // Токена не видели. Отличаем «не участвовал» от «не смогли посмотреть»:
      // если объявленная сеть не прочиталась, промахом это считать нельзя.
      const declared = getChain(drop.chain);
      if (!declared || !readChains.includes(declared.title) || excluded.has(drop.name)) {
        unavailableCampaigns.push(drop.name);
        continue;
      }
      checked++;
      missed.push({
        id: drop.id,
        name: drop.name,
        token: drop.token,
        chain: drop.chain,
        chainTitle: declared.title,
        airdropDate: drop.date,
        minAmount: drop.minAmount,
      });
      continue;
    }

    // Волны раздачи. Многие программы раздавали по нескольку раз, и раньше
    // всё, кроме первого раунда, выпадало из окна: у Optimism так терялись
    // четыре раунда из пяти. Каждая волна разбирается отдельно и попадает
    // в отчёт своей строкой — как это и было на самом деле.
    const waveDates: number[] = [drop.date, ...(drop.waves ?? [])]
      .map((d) => new Date(d).getTime())
      .filter((t) => Number.isFinite(t))
      .sort((a, b) => a - b);

    checked++;

    // Приходы от вероятных раздатчиков — тоже волны, просто их даты
    // в справочнике не записаны. Собираем их в отдельные окна и добавляем
    // к известным: так поздние раунды перестают теряться, а даты при этом
    // берутся из цепочки, а не выдумываются.
    const fromDistributors: number[] = [];
    for (const entry of perChainReceipts) {
      for (const transfer of entry.transfers) {
        const key = `${entry.chain.id}:${drop.contract.toLowerCase()}:${transfer.from}`;
        if (distributors.has(key)) fromDistributors.push(transfer.timestamp);
      }
    }
    fromDistributors.sort((a, b) => a - b);

    for (const stamp of fromDistributors) {
      const covered = waveDates.some(
        (start) => stamp >= start && stamp - start <= CLAIM_WINDOW_MS,
      );
      if (!covered) waveDates.push(stamp);
    }
    waveDates.sort((a, b) => a - b);

    // Приход относим к волне, в чьё окно он попал. Окно — 90 дней, но не
    // длиннее, чем до следующей волны, иначе раунды перекрывались бы.
    const waveOf = (timestamp: number): number => {
      for (let i = waveDates.length - 1; i >= 0; i--) {
        const start = waveDates[i]!;
        if (timestamp < start) continue;
        const nextStart = waveDates[i + 1];
        const limit = nextStart !== undefined
          ? Math.min(CLAIM_WINDOW_MS, nextStart - start)
          : CLAIM_WINDOW_MS;
        return timestamp - start <= limit ? i : -1;
      }
      return -1;
    };

    const perWave = new Map<number, ReturnType<typeof summarize>[]>();
    let anyLater = 0;
    let laterChain = perChainReceipts[0]!.chain;
    let laterFirst = Number.POSITIVE_INFINITY;

    function summarize(entry: Receipts, wave: number) {
      let total = 0;
      let firstAt = Number.POSITIVE_INFINITY;
      let firstHash = "";
      const claimed: TokenTransfer[] = [];

      for (const transfer of entry.transfers) {
        if (waveOf(transfer.timestamp) !== wave) continue;
        const amount = toAmount(transfer.value, transfer.decimals);
        if (amount * drop.athPrice < DUST_VALUE_USD) continue;
        total += amount;
        claimed.push(transfer);
        if (transfer.timestamp < firstAt) {
          firstAt = transfer.timestamp;
          firstHash = transfer.hash;
        }
      }

      return {
        chain: entry.chain,
        wallets: entry.wallets,
        claimed,
        total,
        count: claimed.length,
        firstAt,
        firstHash,
      };
    }

    for (const entry of perChainReceipts) {
      for (const transfer of entry.transfers) {
        if (waveOf(transfer.timestamp) >= 0) continue;
        anyLater += toAmount(transfer.value, transfer.decimals);
        if (transfer.timestamp < laterFirst) {
          laterFirst = transfer.timestamp;
          laterChain = entry.chain;
        }
      }
      for (let wave = 0; wave < waveDates.length; wave++) {
        const summary = summarize(entry, wave);
        if (summary.count === 0) continue;
        const list = perWave.get(wave) ?? [];
        list.push(summary);
        perWave.set(wave, list);
      }
    }

    if (perWave.size === 0) {
      if (!anyLater || !Number.isFinite(laterFirst)) continue;
      laterOnly.push({
        id: drop.id,
        name: drop.name,
        token: drop.token,
        chainTitle: laterChain.title,
        airdropDate: drop.date,
        amount: anyLater,
        receivedAt: new Date(laterFirst).toISOString(),
      });
      continue;
    }

    for (const [wave, summaries] of [...perWave].sort((a, b) => a[0] - b[0])) {
      // Сеть выбираем ту, где по этой волне получено больше всего: адрес
      // контракта у многих токенов одинаков во всех сетях, и без этого
      // бридж между сетями считался бы дважды.
      const best = summaries.reduce((a, b) => (b.total > a.total ? b : a));

      const hit: AirdropHit = {
        id: waveDates.length > 1 ? `${drop.id}-${wave + 1}` : drop.id,
        name: drop.name,
        token: drop.token,
        wave: wave + 1,
        waveCount: waveDates.length,
        chain: best.chain.id,
        chainTitle: best.chain.title,
        airdropDate: new Date(waveDates[wave]!).toISOString().slice(0, 10),
        receivedAt: new Date(best.firstAt).toISOString(),
        amount: best.total,
        transfers: best.count,
        laterAmount: anyLater,
        valueAtHigh: Math.round(best.total * drop.athPrice),
        // Считается ниже, когда приедут дневные цены по всем траншам.
        valueAtDrop: null,
        tranches: best.claimed
          .slice()
          .sort((a, b) => a.timestamp - b.timestamp)
          .map((t) => ({
            receivedAt: new Date(t.timestamp).toISOString(),
            amount: toAmount(t.value, t.decimals),
            price: null,
            value: null,
          })),
        athPrice: drop.athPrice,
        wallets: [...new Set(best.claimed.map((tx) => tx.to))],
        // Заполняется ниже одним заходом: последовательные RPC-вызовы
        // в этом цикле добавляли по секунде на каждое попадание.
        stillHolding: false,
        kind: "candidate",
        txHash: best.firstHash,
      };

      hits.push(hit);
      holdingChecks.push({ hit, chain: best.chain, contract: drop.contract });
    }
  }

  // Баланс проверяем по тому кошельку, который эту раздачу и получил.
  const holdings = await Promise.all(
    holdingChecks.map(async (c) => {
      const owners = c.hit.wallets.length > 0 ? c.hit.wallets : wallets;
      const results = await Promise.all(owners.map((w) => holdsToken(c.chain, c.contract, w)));
      return results.some(Boolean);
    }),
  );
  holdingChecks.forEach((c, i) => {
    c.hit.stillHolding = holdings[i]!;
  });

  // Каждый транш оцениваем по закрытию его собственного дня. Одна цена «на дату
  // раздачи» на всю раздачу врала тем сильнее, чем дольше её выдавали: у AEVO
  // между первым и последним траншем прошло три месяца.
  await Promise.all(
    hits.map(async (hit) => {
      const stamps = hit.tranches.map((t) => new Date(t.receivedAt).getTime());
      const prices = await getDailyPrices(hit.token, stamps);

      let total = 0;
      let priced = 0;
      for (const tranche of hit.tranches) {
        const price = priceOnDay(prices, new Date(tranche.receivedAt).getTime());
        if (price === null) continue;
        tranche.price = price;
        tranche.value = Math.round(tranche.amount * price);
        total += tranche.amount * price;
        priced++;
      }

      // Биржа не ответила или пары нет — падаем на цену дня раздачи из
      // справочника. Она грубее (одна на все транши), но это лучше нуля.
      if (priced === 0) {
        const fallback = airdrops.find((d) => hit.id === d.id || hit.id.startsWith(`${d.id}-`))?.dropPrice;
        if (typeof fallback === "number") {
          for (const tranche of hit.tranches) {
            tranche.price = fallback;
            tranche.value = Math.round(tranche.amount * fallback);
            total += tranche.amount * fallback;
            priced++;
          }
        }
      }

      hit.valueAtDrop = priced > 0 ? Math.round(total) : null;
    }),
  );

  hits.sort((a, b) => b.valueAtHigh - a.valueAtHigh);
  missed.sort((a, b) => a.airdropDate.localeCompare(b.airdropDate));

  return {
    wallets,
    checked,
    hits,
    missed,
    laterOnly,
    totalValueAtHigh: hits.reduce((sum, h) => sum + h.valueAtHigh, 0),
    totalValueAtDrop: hits.reduce((sum, h) => sum + (h.valueAtDrop ?? 0), 0),
    pricedAtDrop: hits.filter((h) => h.valueAtDrop !== null).length,
    chains: [...new Set(hits.map((h) => h.chainTitle))],
    skippedChains,
    readChains,
    limitedChains,
    unsupportedCount: unavailableCampaigns.length,
    unavailableCampaigns,
    excludedTokens: [...excluded],
    checkedAt: new Date().toISOString(),
  };
}
