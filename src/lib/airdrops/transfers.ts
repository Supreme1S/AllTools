/**
 * История ERC-20 переводов кошелька.
 *
 * Нужна ровно для одного: понять, получал ли адрес токен раздачи — и когда.
 * Прошлая версия чекера смотрела balanceOf на последнем блоке, то есть
 * отвечала на вопрос «лежит ли токен сейчас». Продавший получал «не участвовал».
 */

import type { EvmChain } from "./chains";

export interface TokenTransfer {
  contract: string;
  from: string;
  to: string;
  value: bigint;
  decimals: number;
  timestamp: number;
  hash: string;
}

/** Сколько записей берём за раз и сколько страниц готовы пролистать. */
const PAGE_SIZE = 1000;
const MAX_PAGES = 2;
const FETCH_TIMEOUT_MS = 12000;

interface RawTransfer {
  contractAddress?: string;
  from?: string;
  to?: string;
  value?: string;
  tokenDecimal?: string;
  timeStamp?: string;
  hash?: string;
}

function normalizeRow(row: RawTransfer): TokenTransfer | null {
  if (!row.contractAddress || !row.to || !row.from || row.value === undefined) return null;
  let value: bigint;
  try {
    value = BigInt(row.value);
  } catch {
    return null;
  }
  const decimals = Number(row.tokenDecimal);
  const timestamp = Number(row.timeStamp);
  return {
    contract: row.contractAddress.toLowerCase(),
    from: row.from.toLowerCase(),
    to: row.to.toLowerCase(),
    value,
    decimals: Number.isFinite(decimals) ? decimals : 18,
    timestamp: Number.isFinite(timestamp) ? timestamp * 1000 : 0,
    hash: row.hash ?? "",
  };
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function readRows(payload: unknown): RawTransfer[] {
  if (!payload || typeof payload !== "object") return [];
  const result = (payload as { result?: unknown }).result;
  return Array.isArray(result) ? (result as RawTransfer[]) : [];
}

/**
 * Переводы токенов адреса, от старых к новым.
 *
 * Сортировка по возрастанию тут принципиальна: раздачи прилетают рано, поэтому
 * первые страницы — самые ценные, и на глубоких кошельках можно остановиться,
 * не вычитывая всю историю.
 */
export async function fetchTokenTransfers(
  chain: EvmChain,
  address: string,
  etherscanKey: string | null,
): Promise<TokenTransfer[]> {
  const base = etherscanKey
    ? `https://api.etherscan.io/v2/api?chainid=${chain.chainId}&apikey=${etherscanKey}`
    : chain.blockscout
      ? `${chain.blockscout}/api`
      : null;

  if (!base) return [];

  const collected: TokenTransfer[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url =
      `${base}${base.includes("?") ? "&" : "?"}module=account&action=tokentx` +
      `&address=${address}&sort=asc&page=${page}&offset=${PAGE_SIZE}`;

    let rows: RawTransfer[];
    try {
      rows = readRows(await fetchJson(url));
    } catch {
      // Сеть не ответила — отдаём то, что успели собрать: отчёт соберётся
      // по остальным цепочкам, а не упадёт целиком.
      break;
    }

    for (const row of rows) {
      const normalized = normalizeRow(row);
      if (normalized) collected.push(normalized);
    }

    if (rows.length < PAGE_SIZE) break;
  }

  return collected;
}
