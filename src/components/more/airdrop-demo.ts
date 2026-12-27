import type { AirdropHit, WalletReport } from "@/lib/airdrops/check";

function demoHit(id: string, name: string, token: string, chainTitle: string, receivedAt: string, amount: number, price: number, peak: number): AirdropHit {
  return {
    id, name, token, chain: "demo", chainTitle, receivedAt, airdropDate: receivedAt.slice(0, 10),
    wave: 1, waveCount: 1, amount, transfers: 1, laterAmount: 0,
    tranches: [{ receivedAt, amount, price, value: amount * price }],
    athPrice: peak, valueAtHigh: amount * peak, valueAtDrop: amount * price,
    kind: "claim", wallets: [], stillHolding: false, txHash: "",
  };
}

const hits = [
  demoHit("demo-signal", "Сигнал с орбиты", "ORBIT", "Учебная сеть A", "2025-02-11T12:00:00Z", 120, 2, 8),
  demoHit("demo-noise", "Шум блока", "NOISE", "Учебная сеть B", "2025-07-26T14:00:00Z", 210, 1, 3),
  demoHit("demo-comet", "Хвост кометы", "TAIL", "Учебная сеть A", "2024-08-03T11:00:00Z", 140, 1, 3),
];

export const DEMO_REPORT: WalletReport = {
  wallets: [], checked: 5, hits, missed: [], laterOnly: [],
  totalValueAtHigh: hits.reduce((acc, hit) => acc + hit.valueAtHigh, 0),
  totalValueAtDrop: hits.reduce((acc, hit) => acc + (hit.valueAtDrop ?? 0), 0),
  pricedAtDrop: hits.length, chains: ["Учебная сеть A", "Учебная сеть B"],
  skippedChains: [], readChains: [], limitedChains: [], unsupportedCount: 0, checkedAt: "",
};
