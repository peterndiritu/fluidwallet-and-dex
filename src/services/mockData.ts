import { Asset, Transaction, NFT, Protocol, LendingPosition } from '../types';

export const MOCK_ASSETS: Asset[] = [
  {
    id: '1',
    symbol: 'ETH',
    name: 'Ethereum',
    balance: 2.45,
    price: 3450.20,
    change24h: 2.4,
    value: 8452.99,
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    chain: 'ethereum'
  },
  {
    id: '2',
    symbol: 'USDC',
    name: 'USD Coin',
    balance: 12500,
    price: 1.00,
    change24h: 0.01,
    value: 12500,
    icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png',
    chain: 'ethereum'
  },
  {
    id: '3',
    symbol: 'MATIC',
    name: 'Polygon',
    balance: 4500,
    price: 0.85,
    change24h: -1.2,
    value: 3825,
    icon: 'https://cryptologos.cc/logos/polygon-matic-logo.png',
    chain: 'polygon'
  },
  {
    id: '4',
    symbol: 'SOL',
    name: 'Solana',
    balance: 120,
    price: 145.50,
    change24h: 5.8,
    value: 17460,
    icon: 'https://cryptologos.cc/logos/solana-sol-logo.png',
    chain: 'solana'
  }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx1',
    type: 'swap',
    asset: 'ETH',
    amount: 0.5,
    status: 'completed',
    timestamp: '2024-03-15T10:30:00Z',
    hash: '0x7d...a3e1'
  },
  {
    id: 'tx2',
    type: 'receive',
    asset: 'USDC',
    amount: 1500,
    status: 'completed',
    timestamp: '2024-03-14T15:45:00Z',
    hash: '0x4b...f2d9',
    from: '0x1234...5678'
  },
  {
    id: 'tx3',
    type: 'lend',
    asset: 'ETH',
    amount: 1.0,
    status: 'pending',
    timestamp: '2024-03-15T12:00:00Z',
    hash: '0x9a...c4b2'
  }
];

export const MOCK_NFTS: NFT[] = [
  {
    id: 'nft1',
    name: 'Bored Ape #4521',
    collection: 'Bored Ape Yacht Club',
    image: 'https://picsum.photos/seed/bayc/400/400',
    floorPrice: 12.5,
    chain: 'Ethereum'
  },
  {
    id: 'nft2',
    name: 'Pudgy Penguin #123',
    collection: 'Pudgy Penguins',
    image: 'https://picsum.photos/seed/pudgy/400/400',
    floorPrice: 5.2,
    chain: 'Ethereum'
  }
];

export const MOCK_PROTOCOLS: Protocol[] = [
  {
    id: 'aave',
    name: 'Aave V3',
    description: 'Decentralized non-custodial liquidity protocol.',
    tvl: 12500000000,
    apr: 4.5,
    icon: 'https://cryptologos.cc/logos/aave-aave-logo.png',
    category: 'lending'
  },
  {
    id: 'uniswap',
    name: 'Uniswap V3',
    description: 'Decentralized trading protocol.',
    tvl: 4200000000,
    apr: 12.8,
    icon: 'https://cryptologos.cc/logos/uniswap-uni-logo.png',
    category: 'dex'
  }
];

export const MOCK_LENDING_POSITIONS: LendingPosition[] = [
  {
    protocol: 'Aave V3',
    asset: 'ETH',
    supplied: 1.5,
    borrowed: 0.5,
    apy: 3.2,
    healthFactor: 2.4
  }
];
