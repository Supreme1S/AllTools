/**
 * EVM-сети, по которым чекер умеет искать историю переводов.
 *
 * Blockscout отвечает без ключа — на нём держится бесплатный режим.
 * Там, где публичного Blockscout нет (Optimism, Scroll, BSC), нужен
 * бесплатный ключ Etherscan V2: один ключ работает на все сети сразу.
 */

export interface EvmChain {
  /** Значение поля chain в data/airdrops.json. */
  id: string;
  /** Номер сети — им Etherscan V2 выбирает цепочку. */
  chainId: number;
  title: string;
  /** База Blockscout без ключа; null — сеть доступна только через Etherscan. */
  blockscout: string | null;
  /** Публичный RPC для проверки текущего баланса. */
  rpc: string[];
}

export const EVM_CHAINS: EvmChain[] = [
  {
    id: "ethereum",
    chainId: 1,
    title: "Ethereum",
    blockscout: "https://eth.blockscout.com",
    rpc: [
      "https://eth.llamarpc.com",
      "https://ethereum-rpc.publicnode.com",
      "https://eth.drpc.org",
    ],
  },
  {
    id: "arbitrum",
    chainId: 42161,
    title: "Arbitrum",
    blockscout: "https://arbitrum.blockscout.com",
    rpc: ["https://arbitrum-one-rpc.publicnode.com", "https://arbitrum.drpc.org"],
  },
  {
    id: "base",
    chainId: 8453,
    title: "Base",
    blockscout: "https://base.blockscout.com",
    rpc: ["https://base-rpc.publicnode.com", "https://base.drpc.org"],
  },
  {
    id: "polygon",
    chainId: 137,
    title: "Polygon",
    blockscout: "https://polygon.blockscout.com",
    rpc: ["https://polygon-bor-rpc.publicnode.com", "https://polygon.drpc.org"],
  },
  {
    id: "zksync",
    chainId: 324,
    title: "zkSync Era",
    blockscout: "https://zksync.blockscout.com",
    rpc: ["https://mainnet.era.zksync.io", "https://zksync.drpc.org"],
  },
  {
    id: "optimism",
    chainId: 10,
    title: "Optimism",
    blockscout: "https://optimism.blockscout.com",
    rpc: ["https://optimism-rpc.publicnode.com", "https://optimism.drpc.org"],
  },
  {
    id: "scroll",
    chainId: 534352,
    title: "Scroll",
    blockscout: "https://blockscout.scroll.io",
    rpc: ["https://scroll-rpc.publicnode.com", "https://scroll.drpc.org"],
  },
  {
    id: "mode",
    chainId: 34443,
    title: "Mode",
    blockscout: "https://explorer.mode.network",
    rpc: ["https://mainnet.mode.network"],
  },
  {
    id: "bsc",
    chainId: 56,
    title: "BNB Chain",
    blockscout: null,
    rpc: ["https://bsc-rpc.publicnode.com", "https://bsc.drpc.org"],
  },
  {
    id: "linea",
    chainId: 59144,
    title: "Linea",
    blockscout: null,
    rpc: ["https://linea-rpc.publicnode.com", "https://linea.drpc.org"],
  },
  {
    id: "taiko",
    chainId: 167000,
    title: "Taiko",
    blockscout: null,
    rpc: ["https://rpc.mainnet.taiko.xyz"],
  },
];

const BY_ID = new Map(EVM_CHAINS.map((c) => [c.id, c]));

export function getChain(id: string): EvmChain | null {
  return BY_ID.get(id) ?? null;
}

/** Есть ли у нас чем читать эту сеть прямо сейчас. */
export function isChainSupported(id: string, hasEtherscanKey: boolean): boolean {
  const chain = BY_ID.get(id);
  if (!chain) return false;
  return chain.blockscout !== null || hasEtherscanKey;
}
