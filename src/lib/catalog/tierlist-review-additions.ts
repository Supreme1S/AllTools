import type { TierReview } from "./tierlist-review";
import { AI_TIER_FACTS } from "./tierlist-facts-ai";
import { CRYPTO_TIER_FACTS } from "./tierlist-facts-crypto";
import { DATA_WEB3_TIER_FACTS } from "./tierlist-facts-data-web3";
import { TOOLS_TIER_FACTS } from "./tierlist-facts-tools";

export const ALL_TIER_REVIEW_ADDITIONS: Readonly<Record<string, TierReview>> = {
  ...CRYPTO_TIER_FACTS,
  ...TOOLS_TIER_FACTS,
  ...DATA_WEB3_TIER_FACTS,
  ...AI_TIER_FACTS,
};
