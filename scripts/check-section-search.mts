import assert from "node:assert/strict";
import { filterSearch, matchesSearch } from "../src/lib/search";

assert(matchesSearch(["Ledger", "Аппаратный кошелёк"], "кошелек леджер"));
assert(!matchesSearch(["Exodus", "Горячий кошелёк"], "кошелек леджер"));
assert(matchesSearch(["Bybit", "Биржа деривативов"], "байбит биржа"));
assert(matchesSearch(["ChatGPT Plus"], "чатгпт плюс"));
assert(!matchesSearch(["Bridge", "Cross-chain transfers"], "AI"));
assert(matchesSearch(["Торговый калькулятор"], "расчёт"));
assert(matchesSearch(["Аирдропы", "airdrop"], "дроп"));
const records = [
  { title: "Не биржа", description: "Сравнение с Binance" },
  { title: "Binance", description: "Торговая площадка" },
  { title: "Bybit", description: "Торговая площадка" },
];
assert.deepEqual(filterSearch(records, "binance", (r) => r.title, (r) => [r.description]).map((r) => r.title), ["Binance", "Не биржа"]);
console.log("Search: transliteration, ё/е, all-word queries, title ranking and short-term matching passed");
