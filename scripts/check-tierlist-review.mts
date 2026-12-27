import assert from "node:assert/strict";
import { getAllServices } from "../src/lib/catalog/queries";
import { buildTierlist, TIERLIST_REVIEWS } from "../src/lib/catalog/tierlist-review";

const catalog = await getAllServices();
assert.ok(catalog.length > 0, "Catalog fixture is missing");
const rows = buildTierlist(catalog).flatMap(({ services }) => services);
const reviewed = rows.filter(({ review }) => review);
const archived = new Set(catalog.filter(({ editorial_status }) => editorial_status).map(({ slug }) => slug));
assert.equal(new Set(rows.map(({ slug }) => slug)).size, rows.length);
assert.ok(rows.every(({ slug }) => !archived.has(slug)));
assert.deepEqual(
  reviewed.map(({ slug }) => slug).sort(),
  Object.keys(TIERLIST_REVIEWS).sort(),
);
assert.ok(reviewed.every(({ review }) => new URL(review!.source).protocol === "https:"));
for (const slug of ["standx", "ostium"]) {
  assert.equal(rows.find((row) => row.slug === slug)?.category, "Биржи DEX");
}
assert.match(rows.find(({ slug }) => slug === "mexc")?.review?.fact ?? "", /верификации/);
console.log(`Tier list contains ${rows.length} unique entries and ${reviewed.length} source-backed reviews.`);
