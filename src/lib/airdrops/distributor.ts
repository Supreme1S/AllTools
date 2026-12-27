/**
 * Кто прислал токен: раздатчик или пул.
 *
 * Дат всех волн у нас нет и взять их неоткуда: у Optimism пять раундов,
 * у EigenLayer три сезона, и справочники таких дат не отдают. Зато сам
 * раздатчик виден по следу в цепочке — он рассылает токен сотням адресов,
 * тогда как пул DEX гоняет его по кругу между десятком одних и тех же.
 *
 * Проверенный на реальных данных пример: отправитель второй волны OP разослал
 * токен 113 адресам из 186 переводов, отправители поздних волн — 200 из 200,
 * а пул, через который кошелёк покупал OP, — 24 из 123.
 *
 * Адреса раздатчиков одинаковы для всех пользователей, поэтому вердикт
 * кэшируется в процессе и со второго отчёта достаётся бесплатно.
 */

import type { EvmChain } from "./chains";

/** Сколько разных получателей делает отправителя раздатчиком. */
const MIN_RECIPIENTS = 30;
/** И какая доля переводов должна приходиться на разные адреса. */
const MIN_UNIQUE_RATIO = 0.4;

const SAMPLE_SIZE = 200;
const FETCH_TIMEOUT_MS = 9000;

/** Имена контрактов, по которым раздатчик виден сразу, без второго запроса. */
const DISTRIBUTOR_NAME = /merkle|distribut|airdrop|claim|reward/i;

const cache = new Map<string, Promise<boolean>>();

/** Контракт ли отправитель и как он называется. */
async function describe(
  chain: EvmChain,
  sender: string,
): Promise<{ isContract: boolean; name: string } | null> {
  if (!chain.blockscout) return null;
  try {
    const response = await fetch(`${chain.blockscout}/api/v2/addresses/${sender}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { is_contract?: boolean; name?: string | null };
    return { isContract: data.is_contract === true, name: data.name ?? "" };
  } catch {
    return null;
  }
}

async function probe(chain: EvmChain, contract: string, sender: string): Promise<boolean> {
  if (!chain.blockscout) return false;

  // Горячие кошельки бирж тоже рассылают токен сотням адресов, поэтому одной
  // «многоадресности» мало. Раздатчик — всегда контракт, биржевой кошелёк —
  // обычный адрес, и это отсекает главный источник ложных срабатываний.
  const info = await describe(chain, sender);
  if (!info || !info.isContract) return false;
  // У большинства раздатчиков это прямо написано в имени контракта —
  // тогда второй запрос не нужен.
  if (DISTRIBUTOR_NAME.test(info.name)) return true;

  try {
    const url =
      `${chain.blockscout}/api?module=account&action=tokentx` +
      `&address=${sender}&contractaddress=${contract}&sort=desc&page=1&offset=${SAMPLE_SIZE}`;
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return false;

    const payload: unknown = await response.json();
    const rows = (payload as { result?: unknown }).result;
    if (!Array.isArray(rows)) return false;

    const from = sender.toLowerCase();
    const recipients = new Set<string>();
    let outgoing = 0;

    for (const row of rows as { from?: string; to?: string }[]) {
      if (row.from?.toLowerCase() !== from || !row.to) continue;
      outgoing++;
      recipients.add(row.to.toLowerCase());
    }

    if (outgoing === 0) return false;
    return recipients.size >= MIN_RECIPIENTS && recipients.size / outgoing >= MIN_UNIQUE_RATIO;
  } catch {
    return false;
  }
}

/** Похож ли отправитель на раздатчика этого токена. Ошибку читаем как «нет». */
export function isDistributor(
  chain: EvmChain,
  contract: string,
  sender: string,
): Promise<boolean> {
  const key = `${chain.id}:${contract.toLowerCase()}:${sender.toLowerCase()}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const pending = probe(chain, contract, sender);
  // Don't pin negative results after transient explorer failures.
  if (cache.size >= 512) cache.clear();
  cache.set(key, pending);
  void pending.then((found) => {
    if (!found && cache.get(key) === pending) cache.delete(key);
  });
  return pending;
}
