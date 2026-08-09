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

export interface AirdropRecord {
  id: string;
  name: string;
  token: string;
  date: string;
  chain: string;
  minAmount: number;
  athPrice: number;
  contract?: string;
}

/** Как классифицирован приход токена. */
export type HitKind = "claim" | "later";

export interface AirdropHit {
  id: string;
  name: string;
  token: string;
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
  /** Стоимость полученного по историческому максимуму цены. */
  valueAtHigh: number;
  athPrice: number;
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

export interface WalletReport {
  wallet: string;
  /** Сколько раздач вообще проверено. */
  checked: number;
  hits: AirdropHit[];
  missed: MissedAirdrop[];
  totalValueAtHigh: number;
  chains: string[];
  /** Сети, которые не удалось прочитать — чтобы не выдавать пробел за ноль. */
  skippedChains: string[];
  /** Раздачи вне EVM: их этот чекер не покрывает. */
  unsupportedCount: number;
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

/** Все приходы одного токена на адрес. */
interface Receipts {
  chain: EvmChain;
  transfers: TokenTransfer[];
}

/**
 * Приходы токенов: контракт → по каждой сети отдельно.
 *
 * Раскладка именно по сетям принципиальна. У многих токенов адрес контракта
 * одинаков во всех сетях (у ZRO он один на Ethereum, Arbitrum, Base и BSC),
 * и если складывать их вместе, то перевод токена между сетями считается
 * дважды: на этом кошельке ZRO так вырастал со 179 штук до 56 666.
 *
 * Ключ при этом не привязан к полю chain из справочника — оно местами врёт
 * (MODE записан на Ethereum, ZRO на «layerzero»), а адрес контракта надёжнее.
 */
function indexReceipts(
  perChain: { chain: EvmChain; transfers: TokenTransfer[] }[],
  address: string,
): Map<string, Receipts[]> {
  const wallet = address.toLowerCase();
  const index = new Map<string, Receipts[]>();

  for (const { chain, transfers } of perChain) {
    const perContract = new Map<string, TokenTransfer[]>();

    for (const transfer of transfers) {
      if (transfer.to !== wallet) continue;
      // Переводы на ноль токенов рассылают спамеры и контракты-обёртки.
      // Без этой отсечки ARB на кошельке Виталика показывался как «получен, 0 штук».
      if (transfer.value === 0n) continue;

      const list = perContract.get(transfer.contract);
      if (list) list.push(transfer);
      else perContract.set(transfer.contract, [transfer]);
    }

    for (const [contract, list] of perContract) {
      const entry = index.get(contract);
      if (entry) entry.push({ chain, transfers: list });
      else index.set(contract, [{ chain, transfers: list }]);
    }
  }

  return index;
}

export async function buildWalletReport(address: string): Promise<WalletReport> {
  const wallet = address.trim().toLowerCase();
  const etherscanKey = process.env.ETHERSCAN_API_KEY?.trim() || null;
  const airdrops = await loadAirdrops();

  // Читаем каждую доступную сеть один раз, а не по разу на токен.
  const readableChains = EVM_CHAINS.filter((c) => c.blockscout !== null || etherscanKey);
  const perChain = await Promise.all(
    readableChains.map(async (chain) => ({
      chain,
      transfers: await fetchTokenTransfers(chain, wallet, etherscanKey),
    })),
  );

  // Пустая история неотличима от сбоя источника, поэтому такую сеть помечаем
  // пропущенной, а не считаем, что раздач там не было.
  const liveChains = perChain.filter((c) => c.transfers.length > 0);
  const skippedChains = perChain
    .filter((c) => c.transfers.length === 0)
    .map((c) => c.chain.title);

  const receiptsByContract = indexReceipts(liveChains, wallet);
  const liveChainIds = new Set(liveChains.map((c) => c.chain.id));

  const hits: AirdropHit[] = [];
  const missed: MissedAirdrop[] = [];
  const holdingChecks: { hit: AirdropHit; chain: EvmChain; contract: string }[] = [];
  let unsupportedCount = 0;
  let checked = 0;

  for (const drop of airdrops) {
    if (!drop.contract) {
      unsupportedCount++;
      continue;
    }

    const perChainReceipts = receiptsByContract.get(drop.contract.toLowerCase());

    if (!perChainReceipts || perChainReceipts.length === 0) {
      // Токена не видели. Отличаем «не участвовал» от «не смогли посмотреть»:
      // если объявленная сеть не прочиталась, промахом это считать нельзя.
      const declared = getChain(drop.chain);
      if (!declared || !liveChainIds.has(declared.id)) {
        unsupportedCount++;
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

    checked++;

    const airdropTime = new Date(drop.date).getTime();

    // Раздачи часто приходят частями: у AEVO кошелёк получал токены
    // еженедельно почти три месяца, и по первому приходу выходило 323 токена
    // вместо 49 000. Поэтому внутри сети приходы складываем, а между сетями —
    // берём одну, где получено больше всего, иначе бридж посчитается дважды.
    const summarized = perChainReceipts.map((entry) => {
      let total = 0;
      let laterTotal = 0;
      let count = 0;
      let firstAt = Number.POSITIVE_INFINITY;
      let firstHash = "";
      // Запасная дата на случай, когда в окно раздачи не попало ничего:
      // без неё firstAt оставался Infinity и toISOString() падал с RangeError.
      let earliestAt = Number.POSITIVE_INFINITY;
      let earliestHash = "";

      for (const transfer of entry.transfers) {
        const amount = toAmount(transfer.value, transfer.decimals);
        const inWindow =
          !Number.isFinite(airdropTime) || transfer.timestamp - airdropTime <= CLAIM_WINDOW_MS;

        if (transfer.timestamp < earliestAt) {
          earliestAt = transfer.timestamp;
          earliestHash = transfer.hash;
        }

        if (!inWindow) {
          laterTotal += amount;
          continue;
        }
        total += amount;
        count++;
        if (transfer.timestamp < firstAt) {
          firstAt = transfer.timestamp;
          firstHash = transfer.hash;
        }
      }

      return {
        chain: entry.chain,
        total,
        laterTotal,
        count,
        firstAt: count > 0 ? firstAt : earliestAt,
        firstHash: count > 0 ? firstHash : earliestHash,
      };
    });

    // Сеть выбираем только среди тех, где приход попал в окно раздачи.
    // Отката «нет попаданий — считаем все переводы» тут быть не должно: именно
    // он возвращал ZRO через Arbitrum, где были одни бриджи годом позже.
    const withClaim = summarized.filter((s) => s.count > 0);
    const best = withClaim.length > 0
      ? withClaim.reduce((a, b) => (b.total > a.total ? b : a))
      : summarized.reduce((a, b) => (b.laterTotal > a.laterTotal ? b : a));

    const hit: AirdropHit = {
      id: drop.id,
      name: drop.name,
      token: drop.token,
      chain: best.chain.id,
      chainTitle: best.chain.title,
      airdropDate: drop.date,
      receivedAt: new Date(best.firstAt).toISOString(),
      amount: best.total,
      transfers: best.count,
      laterAmount: best.laterTotal,
      valueAtHigh: Math.round(best.total * drop.athPrice),
      athPrice: drop.athPrice,
      // Заполняется ниже одним заходом: последовательные RPC-вызовы
      // в этом цикле добавляли по секунде на каждое попадание.
      stillHolding: false,
      kind: best.firstAt - airdropTime <= CLAIM_WINDOW_MS ? "claim" : "later",
      txHash: best.firstHash,
    };

    hits.push(hit);
    holdingChecks.push({ hit, chain: best.chain, contract: drop.contract });
  }

  const holdings = await Promise.all(
    holdingChecks.map((c) => holdsToken(c.chain, c.contract, wallet)),
  );
  holdingChecks.forEach((c, i) => {
    c.hit.stillHolding = holdings[i]!;
  });

  hits.sort((a, b) => b.valueAtHigh - a.valueAtHigh);
  missed.sort((a, b) => a.airdropDate.localeCompare(b.airdropDate));

  return {
    wallet,
    checked,
    hits,
    missed,
    totalValueAtHigh: hits.reduce((sum, h) => sum + h.valueAtHigh, 0),
    chains: [...new Set(hits.map((h) => h.chainTitle))],
    skippedChains,
    unsupportedCount,
    checkedAt: new Date().toISOString(),
  };
}
