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
  /** Сколько стоила типичная доля на пике — справочная величина, не обещание. */
  typicalValueAtHigh: number;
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

/** Разрыв между раздачей и приходом токена, после которого это уже похоже на покупку. */
const CLAIM_WINDOW_MS = 400 * 24 * 60 * 60 * 1000;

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

/** Первый приход каждого токена на адрес: контракт → перевод. */
function indexFirstReceipts(transfers: TokenTransfer[], address: string): Map<string, TokenTransfer> {
  const wallet = address.toLowerCase();
  const first = new Map<string, TokenTransfer>();

  for (const transfer of transfers) {
    if (transfer.to !== wallet) continue;
    // Переводы на ноль токенов рассылают спамеры и контракты-обёртки.
    // Без этой отсечки ARB на кошельке Виталика показывался как «получен, 0 штук».
    if (transfer.value === 0n) continue;
    const seen = first.get(transfer.contract);
    if (!seen || transfer.timestamp < seen.timestamp) first.set(transfer.contract, transfer);
  }

  return first;
}

export async function buildWalletReport(address: string): Promise<WalletReport> {
  const wallet = address.trim().toLowerCase();
  const etherscanKey = process.env.ETHERSCAN_API_KEY?.trim() || null;
  const airdrops = await loadAirdrops();

  // Группируем раздачи по сетям — историю читаем один раз на сеть, а не на токен.
  const byChain = new Map<string, AirdropRecord[]>();
  let unsupportedCount = 0;

  for (const drop of airdrops) {
    const chain = getChain(drop.chain);
    if (!chain || !drop.contract) {
      unsupportedCount++;
      continue;
    }
    if (!chain.blockscout && !etherscanKey) {
      unsupportedCount++;
      continue;
    }
    const list = byChain.get(drop.chain) ?? [];
    list.push(drop);
    byChain.set(drop.chain, list);
  }

  const hits: AirdropHit[] = [];
  const missed: MissedAirdrop[] = [];
  const skippedChains: string[] = [];
  let checked = 0;

  const perChain = await Promise.all(
    [...byChain.entries()].map(async ([chainId, drops]) => {
      const chain = EVM_CHAINS.find((c) => c.id === chainId)!;
      const transfers = await fetchTokenTransfers(chain, wallet, etherscanKey);
      return { chain, drops, transfers };
    }),
  );

  for (const { chain, drops, transfers } of perChain) {
    // Пустая история на активной сети неотличима от сбоя источника, поэтому
    // такую сеть помечаем пропущенной, а не считаем, что дропов не было.
    if (transfers.length === 0) {
      skippedChains.push(chain.title);
      continue;
    }

    const receipts = indexFirstReceipts(transfers, wallet);

    for (const drop of drops) {
      checked++;
      const receipt = receipts.get(drop.contract!.toLowerCase());

      if (!receipt) {
        missed.push({
          id: drop.id,
          name: drop.name,
          token: drop.token,
          chain: drop.chain,
          chainTitle: chain.title,
          airdropDate: drop.date,
          typicalValueAtHigh: Math.round(drop.minAmount * drop.athPrice),
        });
        continue;
      }

      const amount = toAmount(receipt.value, receipt.decimals);
      const airdropTime = new Date(drop.date).getTime();
      const gap = receipt.timestamp - airdropTime;

      hits.push({
        id: drop.id,
        name: drop.name,
        token: drop.token,
        chain: drop.chain,
        chainTitle: chain.title,
        airdropDate: drop.date,
        receivedAt: new Date(receipt.timestamp).toISOString(),
        amount,
        valueAtHigh: Math.round(amount * drop.athPrice),
        athPrice: drop.athPrice,
        // Заполняется ниже одним заходом: последовательные RPC-вызовы
        // в этом цикле добавляли по секунде на каждое попадание.
        stillHolding: false,
        kind: Number.isFinite(gap) && gap <= CLAIM_WINDOW_MS ? "claim" : "later",
        txHash: receipt.hash,
      });
    }
  }

  const holdings = await Promise.all(
    hits.map((hit) => {
      const chain = getChain(hit.chain);
      const drop = airdrops.find((d) => d.id === hit.id);
      if (!chain || !drop?.contract) return Promise.resolve(false);
      return holdsToken(chain, drop.contract, wallet);
    }),
  );
  hits.forEach((hit, i) => {
    hit.stillHolding = holdings[i]!;
  });

  hits.sort((a, b) => b.valueAtHigh - a.valueAtHigh);
  missed.sort((a, b) => b.typicalValueAtHigh - a.typicalValueAtHigh);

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
