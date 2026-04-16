export interface Asset {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  price: number;
  change24h: number;
  value: number;
  icon: string;
  chain: 'ethereum' | 'polygon' | 'bsc' | 'solana';
}

export interface Transaction {
  id: string;
  type: 'send' | 'receive' | 'swap' | 'lend' | 'borrow';
  asset: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  timestamp: string;
  hash: string;
  from?: string;
  to?: string;
}

export interface NFT {
  id: string;
  name: string;
  collection: string;
  image: string;
  floorPrice: number;
  chain: string;
}

export interface Protocol {
  id: string;
  name: string;
  description: string;
  tvl: number;
  apr: number;
  icon: string;
  category: 'lending' | 'dex' | 'yield';
}

export interface LendingPosition {
  protocol: string;
  asset: string;
  supplied: number;
  borrowed: number;
  apy: number;
  healthFactor: number;
}

export interface VirtualCard {
  id: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  cardholderName: string;
  balance: number;
  status: 'active' | 'frozen' | 'cancelled';
  type: 'visa' | 'mastercard';
  color: string;
}

export interface LiquidityPool {
  id: string;
  pair: string;
  tokenA: string;
  tokenB: string;
  amountA: number;
  amountB: number;
  share: number;
  apy: number;
  isLocked: boolean;
  isBurned: boolean;
}
