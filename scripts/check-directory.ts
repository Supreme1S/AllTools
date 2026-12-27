// Run with npx tsx scripts/check-directory.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesSearch } from "../src/lib/search";
import { getAllServices, getDirectoryServices } from "../src/lib/catalog/queries";

test("search folds ё, combines terms and ignores inherited synonym keys", () => {
  const fields = ["Bitcoin", "кошелёк"];
  for (const q of ["", "КОШЕЛЕК", "кошелёк bitcoin", "биткоин кошелек"]) {
    assert.ok(matchesSearch(fields, q), q);
  }
  for (const q of ["кошелек xyz", "constructor"]) assert.equal(matchesSearch(fields, q), false);
});

test("directory keeps detail routes and avoids duplicate destinations", async () => {
  const services = await getAllServices();
  const visible = await getDirectoryServices();
  assert.ok(visible.length);
  const links = new Set<string>();
  for (const s of visible) {
    for (const field of [s.slug, s.name, s.domain, s.category, s.short_description, s.long_description]) {
      assert.ok(field?.trim(), s.slug);
    }
    if (!s.outbound_url) {
      assert.ok(s.editorial_status, s.slug);
      continue;
    }
    const url = new URL(s.outbound_url);
    assert.ok(["https:", "http:"].includes(url.protocol), s.slug);
    assert.ok(!url.pathname.includes("/s2/favicons"), s.slug);
    assert.ok(!links.has(url.href), s.slug);
    links.add(url.href);
  }
  for (const slug of ["incogniton", "hydraheaders"]) {
    const s = visible.find((item) => item.slug === slug);
    assert.ok(s?.outbound_url);
    assert.equal(new URL(s.outbound_url).hostname, s.domain);
  }
  for (const slug of ["adspower", "octobrowser"]) {
    assert.ok(services.some((s) => s.slug === slug));
    assert.ok(!visible.some((s) => s.slug === slug));
  }
});
