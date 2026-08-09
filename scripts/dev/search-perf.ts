/** Замер стоимости фильтрации каталога. Запуск: npx tsx scripts/dev/search-perf.ts */
import { getAllServices } from "../../src/lib/catalog/queries";
import { buildHaystack, expandQuery, haystackMatches } from "../../src/lib/search";

async function main() {
  const services = await getAllServices();

  const t0 = performance.now();
  const index = services.map((s) =>
    buildHaystack([s.name, s.domain, s.category, s.subcategory,
      s.short_description, s.detail_tagline, s.long_description]),
  );
  console.log(`индекс построен за ${(performance.now() - t0).toFixed(1)} мс (один раз на загрузку)`);
  console.log(`сервисов: ${services.length}, символов: ${index.join("").length.toLocaleString("ru")}\n`);

  for (const q of ["к", "кош", "кошелек", "binance", "эйрдроп"]) {
    const variants = expandQuery(q);
    const t = performance.now();
    let n = 0;
    for (let i = 0; i < 50; i++) n = index.filter((h) => haystackMatches(h, variants)).length;
    console.log(`  "${q}"`.padEnd(14), `${((performance.now() - t) / 50).toFixed(2)} мс/нажатие, найдено ${n}`);
  }
}
main();
