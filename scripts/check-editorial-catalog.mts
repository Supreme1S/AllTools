import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogToolToService } from "../src/lib/catalog/adapter";
import { getEditorialOverride } from "../src/lib/catalog/editorial";
import { getServiceLink } from "../src/lib/catalog/service-link";
import type { CatalogSnapshot } from "../src/lib/catalog/types";

const { tools } = JSON.parse(readFileSync("data/catalog.json", "utf8")) as CatalogSnapshot;
assert.equal(new Set(tools.map((tool) => tool.slug)).size, tools.length);
const links = new Map<string, ReturnType<typeof getServiceLink>>();
const preserved = ["trustmebro-wallet", "alltools-solo"];

for (const tool of tools) {
  const service = catalogToolToService(tool);
  const revision = getEditorialOverride(tool.slug);
  const link = getServiceLink(service);
  links.set(tool.slug, link);
  assert(service.short_description.trim(), tool.slug);
  if (revision) assert.equal(service.long_description, revision.content.long, tool.slug);
  if (revision?.href === null) assert.equal(link, null, tool.slug);
  if (preserved.includes(tool.slug)) {
    assert.equal(revision, undefined, tool.slug);
    assert.equal(service.long_description, tool.description, tool.slug);
    assert.equal(link?.href, tool.outbound_url, tool.slug);
  }
  if (link) {
    const url = new URL(link.href);
    assert(["https:", "http:"].includes(url.protocol), tool.slug);
    assert(!/\.(?:ico|png|jpe?g|gif|webp|svg)$/i.test(url.pathname), tool.slug);
    if (link.label === "Партнёрская ссылка") assert.match(link.rel, /\bsponsored\b/);
  }
}
for (const slug of ["bybit", "gate-io", "cursor"]) assert.equal(links.get(slug)?.label, "Партнёрская ссылка", slug);
for (const slug of ["cdn", "plantvsundead", "bunnyfi", "connext-bridge"]) assert.equal(links.get(slug), null, slug);
assert.equal(links.get("bip-39")?.label, "Читать стандарт");
console.log(`${tools.length} catalog entries checked; archives, assets, sponsored links and Easter eggs passed`);
