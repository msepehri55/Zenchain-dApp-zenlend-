import type { Chain } from 'viem'

export const ZENCHAIN_TESTNET: Chain = {
  id: 8408,
  name: 'ZenChain Testnet',
  network: 'zenchain-testnet',
  nativeCurrency: { name: 'ZenChain', symbol: 'ZTC', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://zenchain-testnet.api.onfinality.io/public'] },
    public: { http: ['https://zenchain-testnet.api.onfinality.io/public'] }
  },
  blockExplorers: {
    default: { name: 'Zentrace', url: 'https://zentrace.io' }
  },
  testnet: true
}

export const ADDRS = {
  ORACLE: '0x1b7e2509a34273d74c7f1767740e7dc2f63dcaac' as const,
  WZTC:   '0x66d9541d1220488f5d569a8a43e80298df145f4e' as const,
  ZUSDC:  '0xF8aD5140d8B21D68366755DeF1fEFA2e2665060C' as const,
  MARKET_A: '0x64ffc035d2e5992c61cebb92593a71d59149166b' as const, // Collateral WZTC, Borrow ZUSDC
  MARKET_B: '0x0ee00fdd9ea91b5415894bed27c58b294b327da5' as const  // Collateral ZUSDC, Borrow WZTC
}

export const DECIMALS = {
  ZTC: 18,
  WZTC: 18,
  ZUSDC: 6
}

export const WALLETCONNECT_PROJECT_ID = 'bf5a23a055bff3fc877d628b2fe45934'