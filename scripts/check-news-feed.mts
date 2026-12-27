import assert from "node:assert/strict";
import { parseFeed } from "../src/lib/news";

const fixture = { id: "fixture", title: "Test", url: "https://example.com/feed.xml" };
const input = `<rss><channel>
  <item><title>A &amp; B &#x110000; &#65; &#65foo;</title><link>https://example.com/a</link><pubDate>Sat, 26 Dec 2026 10:00:00 GMT</pubDate><guid>same</guid></item>
  <item><title>Invalid date</title><link>https://example.com/b</link><pubDate>not a date</pubDate></item>
  <item><title>Missing date</title><link>https://example.com/c</link></item>
  <item><title>Not a web URL</title><link>javascript:void(0)</link><pubDate>Sat, 26 Dec 2026 10:00:00 GMT</pubDate></item>
</channel></rss>`;
const output = parseFeed(input, fixture);
assert.equal(output.length, 1);
assert.equal(output[0]?.id, "fixture:same");
assert.equal(output[0]?.publishedAt, "2026-12-26T10:00:00.000Z");
assert.equal(output[0]?.title, "A & B � A &#65foo;");
console.log("News feed: malformed entities, missing dates and invalid links passed");
