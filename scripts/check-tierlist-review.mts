import assert from "node:assert/strict";
import { getAllServices } from "../src/lib/catalog/queries";
import { ALL_TIER_REVIEW_ADDITIONS } from "../src/lib/catalog/tierlist-review-additions";
import { buildTierlist, TIERLIST_PLACEMENTS, TIERLIST_REVIEWS } from "../src/lib/catalog/tierlist-review";

const catalog = await getAllServices();
assert.ok(catalog.length > 0, "Catalog fixture is missing");
const tiers = buildTierlist(catalog, ALL_TIER_REVIEW_ADDITIONS);
const rows = tiers.flatMap(({ tier, services }) => services.map((service) => ({ ...service, tier })));
const sources = rows.filter(({ review }) => review.source);
const archived = new Set(catalog.filter(({ editorial_status }) => editorial_status).map(({ slug }) => slug));
const excluded = rows.filter(({ slug }) => archived.has(slug)).map(({ slug }) => slug);
assert.equal(new Set(rows.map(({ slug }) => slug)).size, rows.length);
assert.deepEqual(excluded, []);
for (const [slug, review] of Object.entries(ALL_TIER_REVIEW_ADDITIONS)) {
  if (review.exclude) {
    assert.ok(review.source, `Excluding ${slug} needs a source`);
    assert.ok(review.reason || review.rationale, `Excluding ${slug} needs a reason`);
    assert.ok(!rows.some((row) => row.slug === slug));
  }
}

assert.ok(sources.length && sources.every(({ review }) => new URL(review.source!).protocol === "https:"));
const missing = rows.filter(({ slug }) => !Object.hasOwn(ALL_TIER_REVIEW_ADDITIONS, slug) && !Object.hasOwn(TIERLIST_REVIEWS, slug)).map(({ slug }) => slug);
if (!process.argv.includes("--allow-partial")) assert.deepEqual(missing, [], "Tier entries need individual descriptions before release");
assert.ok(rows.every(({ review }) => review.fact.trim().length > 20));
if (!process.argv.includes("--allow-partial")) {
  assert.ok(rows.filter(({ tier }) => tier === "S" || tier === "D").every(({ rationale }) => rationale?.trim()), "Explain all S and D placements");
}
const bySlug = new Map(rows.map((row) => [row.slug, row]));
for (const slug of ["standx", "ostium"]) {
  assert.equal(bySlug.get(slug)?.category, "Биржи DEX");
}
for (const [slug, placement] of Object.entries(TIERLIST_PLACEMENTS)) {
  assert.equal(bySlug.get(slug)?.tier, placement.tier, slug);
  assert.equal(bySlug.get(slug)?.rationale, placement.rationale, slug);
}
assert.match(bySlug.get("mexc")?.review.fact ?? "", /верификации/);

const withAlternativeReview = buildTierlist(catalog, {
  bybit: { fact: "Test-only replacement for the existing Bybit factual description.", check: "Example", tier: "B", reason: "Test-specific explanation" },
}).find(({ tier }) => tier === "B")?.services.find(({ slug }) => slug === "bybit");
assert.equal(withAlternativeReview?.rationale, "Test-specific explanation");
assert.equal(withAlternativeReview?.review.source, undefined);
const noReason = buildTierlist(catalog, {
  bybit: { fact: "Test-only replacement for the existing Bybit factual description.", check: "Example", tier: "D" },
}).find(({ tier }) => tier === "S")?.services.find(({ slug }) => slug === "bybit");
assert.equal(noReason?.slug, "bybit", "Tier must not change without a reason");
for (const { services } of tiers) {
  const names = services.map(({ name }) => name);
  assert.deepEqual(names, [...names].sort((a,b) => a.localeCompare(b, "ru")));
}
console.log(`Tier list: ${rows.length} entries, ${rows.length - missing.length} supplied descriptions, ${sources.length} with a source.`);
