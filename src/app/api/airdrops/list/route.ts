import { loadAirdrops } from "@/lib/airdrops/check";
import { EVM_CHAINS } from "@/lib/airdrops/chains";

/**
 * Что именно проверяет чекер: список раздач и сетей.
 * Нужен экрану ожидания, чтобы показывать реальные названия, а не заглушки.
 */
export const revalidate = 86400;

export async function GET() {
  const airdrops = await loadAirdrops();

  // Показываем только сети, которые реально читаем: часть подключается
  // бесплатным ключом Etherscan, и без него зажигать их на экране ожидания
  // значило бы обещать то, чего в отчёте не будет.
  const hasKey = Boolean(process.env.ETHERSCAN_API_KEY?.trim());
  const readable = EVM_CHAINS.filter((c) => c.blockscout !== null || hasKey);
  const chainIds = new Set(readable.map((c) => c.id));

  const drops = airdrops
    .filter((d) => d.contract && chainIds.has(d.chain))
    .map((d) => ({ token: d.token, name: d.name, chain: d.chain, date: d.date }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return Response.json({
    drops,
    chains: readable.map((c) => ({ id: c.id, title: c.title })),
  });
}
