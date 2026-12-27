// Run with npx tsx scripts/check-airdrop-history.ts. No network or personal addresses.
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildWalletReport } from "../src/lib/airdrops/check";
import { EVM_CHAINS } from "../src/lib/airdrops/chains";
import { fetchTokenTransfers } from "../src/lib/airdrops/transfers";

test("empty, failed and mixed histories remain distinct", async (t) => {
  const to = "0x" + "b".repeat(40);
  const from = "0x" + "c".repeat(40);
  const row = {
    from, to, contractAddress: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
    tokenDecimal: "18", value: "400000000000000000000", timeStamp: "1600300000",
  };
  let mode = "offline";
  const original = globalThis.fetch;
  const key = process.env.ETHERSCAN_API_KEY;
  delete process.env.ETHERSCAN_API_KEY;
  t.after(() => {
    globalThis.fetch = original;
    if (key !== undefined) process.env.ETHERSCAN_API_KEY = key;
  });
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (mode === "offline" || url.includes("etherscan.io")) throw Error("offline");
    if (mode === "recent") {
      if (!url.includes("/token-transfers?")) throw Error("old endpoint unavailable");
      return Response.json({ items: [{
        from: { hash: from }, to: { hash: to }, token: { address_hash: row.contractAddress, type: "ERC-20" },
        total: { decimals: row.tokenDecimal, value: row.value }, timestamp: "2020-09-17T00:00:00Z",
      }], next_page_params: { index: 1 } });
    }
    if (url.includes("/api/v2/addresses/")) {
      return Response.json({ is_contract: mode === "mixed" && url.endsWith(from), name: "MerkleDistributor" });
    }
    if (!url.includes("action=tokentx")) return Response.json({ result: "0x0" });
    const result = mode === "empty" || !url.includes("eth.blockscout") ? []
      : mode === "invalid" ? [{}] : mode === "mixed" ? [row, { ...row, from: "0x" + "d".repeat(40) }] : [row];
    return Response.json({ status: "1", result });
  };
  const failed = await buildWalletReport([to]);
  assert.equal(failed.readChains.length, 0);
  assert.equal(failed.hits.length, 0);
  mode = "empty";
  const empty = await buildWalletReport([to]);
  assert.ok(empty.readChains.length);
  assert.equal(empty.hits.length, 0);
  mode = "invalid";
  assert.equal((await fetchTokenTransfers(EVM_CHAINS[0]!, to, null)).status, "limited");
  mode = "ordinary";
  const ordinary = await buildWalletReport([to]);
  assert.equal(ordinary.hits.length, 0);
  assert.ok(ordinary.excludedTokens?.includes("Uniswap"));
  assert.equal((await fetchTokenTransfers(EVM_CHAINS[0]!, to, "fixture")).status, "read");
  mode = "recent";
  const recent = await fetchTokenTransfers(EVM_CHAINS[0]!, to, null);
  assert.equal(recent.status, "limited");
  assert.equal(recent.transfers[0]?.value, BigInt(row.value));
  mode = "mixed";
  const mixed = await buildWalletReport([to]);
  assert.deepEqual(mixed.hits.map((hit) => [hit.kind, hit.amount]), [["candidate", 400]]);
});
