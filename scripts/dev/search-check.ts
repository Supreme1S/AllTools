/** Проверка поиска на реальном каталоге. Запуск: npx tsx scripts/dev/search-check.ts */
import { readFileSync } from "node:fs";
import { matchesSearch, expandQuery } from "../../src/lib/search";

type Tool = { name: string; domain: string; category: string; description: string | null };
const tools: Tool[] = JSON.parse(readFileSync("data/catalog.json", "utf8")).tools;
const fields = (t: Tool) => [t.name, t.domain, t.category, t.description];

const cases = ["кошелек","кошелёк","бинанс","binance","юнисвап","uniswap","прокси","обменник","биржа","леджер","эйрдроп","нейросети","метамаск","солана"];
console.log("запрос".padEnd(12), "найдено", "  во что разворачивается");
for (const q of cases) {
  const n = tools.filter((t) => matchesSearch(fields(t), q)).length;
  console.log(q.padEnd(12), String(n).padStart(5), "  ", expandQuery(q).join(", ").slice(0, 50));
}
console.log("\nпустой запрос →", tools.filter((t) => matchesSearch(fields(t), "")).length, "(ожидаем 883)");
console.log("мусор zzzqqq  →", tools.filter((t) => matchesSearch(fields(t), "zzzqqq")).length, "(ожидаем 0)");
