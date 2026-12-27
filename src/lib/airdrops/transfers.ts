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
const FETCH_TIMEOUT_MS = 4500;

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
  if (!row.tokenDecimal || !row.timeStamp || !row.contractAddress || !row.to || !row.from || row.value === undefined) return null;
  let value: bigint;
  try {
    value = BigInt(row.value);
  } catch {
    return null;
  }
  const decimals = Number(row.tokenDecimal);
  const timestamp = Number(row.timeStamp);
  if (value < 0n || !Number.isInteger(decimals) || decimals < 0 || decimals > 255 ||
      !Number.isSafeInteger(timestamp) || timestamp <= 0 || timestamp > Date.now() / 1000 + 300) return null;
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
  if (!payload || typeof payload !== "object") throw new Error("Missing transfer response");
  const { status, message, result } = payload as { status?: string; message?: string; result?: unknown };
  if (Array.isArray(result) && (status !== "0" || /no transactions found/i.test(message ?? ""))) {
    return result as RawTransfer[];
  }
  if ([message, result].some((value) => typeof value === "string" && /^no transactions found\.?$/i.test(value))) return [];
  throw new Error("Explorer did not confirm transfer history");
}

export interface TransferHistory {
  transfers: TokenTransfer[];
  status: "read" | "limited" | "unavailable";
}

type ExplorerItem = {
  from?: { hash?: string };
  to?: { hash?: string };
  token?: { address_hash?: string; decimals?: string; type?: string };
  total?: { value?: string; decimals?: string };
  timestamp?: string;
  transaction_hash?: string;
};

// Last resort when the legacy endpoint is unavailable. A truncated page
// provides evidence of receipts but cannot establish absence of activity.
async function recentTransfers(host: string, address: string): Promise<TransferHistory> {
  try {
    const payload = await fetchJson(`${host}/api/v2/addresses/${address}/token-transfers?type=ERC-20&filter=to`) as {
      items?: ExplorerItem[]; next_page_params?: unknown;
    };
    if (!Array.isArray(payload.items)) throw Error("Missing transfer list");
    let partial = payload.next_page_params !== null;
    const transfers: TokenTransfer[] = [];
    for (const item of payload.items) {
      const row = normalizeRow({
        contractAddress: item.token?.address_hash, from: item.from?.hash, to: item.to?.hash,
        value: item.total?.value, tokenDecimal: item.total?.decimals ?? item.token?.decimals,
        timeStamp: String(Date.parse(item.timestamp ?? "") / 1000), hash: item.transaction_hash,
      });
      if (!row || row.to !== address.toLowerCase() || item.token?.type !== "ERC-20") partial = true;
      else transfers.push(row);
    }
    if (!transfers.length && partial) throw Error("Incomplete transfer list");
    return { transfers, status: partial ? "limited" : "read" };
  } catch {
    return { transfers: [], status: "unavailable" };
  }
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
): Promise<TransferHistory> {
  const base = etherscanKey
    ? `https://api.etherscan.io/v2/api?chainid=${chain.chainId}&apikey=${etherscanKey}`
    : chain.blockscout
      ? `${chain.blockscout}/api`
      : null;

  if (!base) return { transfers: [], status: "unavailable" };

  let partial = false;
  const collected: TokenTransfer[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url =
      `${base}${base.includes("?") ? "&" : "?"}module=account&action=tokentx` +
      `&address=${address}&sort=asc&page=${page}&offset=${PAGE_SIZE}`;

    // Обозреватель периодически отвечает ошибкой или притормаживает под
    // нагрузкой. Без повтора сеть выпадала из отчёта целиком, и один и тот
    // же кошелёк давал то 22 раздачи, то 8 — разброс был именно отсюда.
    let rows: RawTransfer[] | null = null;
    for (let attempt = 0; attempt < 2 && rows === null; attempt++) {
      try {
        rows = readRows(await fetchJson(url));
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 700));
      }
    }
    // Never splice two providers' pages. Retry only an unavailable first page.
    if (rows === null && page === 1 && etherscanKey && chain.blockscout) {
      return fetchTokenTransfers(chain, address, null);
    }
    if (rows === null && page === 1 && chain.blockscout) return recentTransfers(chain.blockscout, address);
    if (rows === null) return { transfers: collected, status: collected.length ? "limited" : "unavailable" };

    for (const row of rows) {
      const normalized = normalizeRow(row);
      if (normalized) collected.push(normalized);
      else partial = true;
    }

    if (rows.length < PAGE_SIZE) return { transfers: collected, status: partial ? "limited" : "read" };
  }

  return { transfers: collected, status: "limited" };
}
