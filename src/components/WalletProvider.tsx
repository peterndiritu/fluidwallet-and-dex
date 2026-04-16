import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Asset, Transaction, NFT, LendingPosition, VirtualCard, LiquidityPool } from '../types';
import { provider, getEthBalance } from '../services/blockchain';
import { ethers } from 'ethers';
import { toast } from 'sonner';

interface WalletContextType {
  address: string;
  assets: Asset[];
  transactions: Transaction[];
  nfts: NFT[];
  lendingPositions: LendingPosition[];
  totalValue: number;
  isLocked: boolean;
  isInitialized: boolean;
  mnemonic: string | null;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  resetWallet: () => void;
  initialize: (walletJson: string) => void;
  sendAsset: (to: string, amount: string) => Promise<void>;
  refreshBalances: () => Promise<void>;
  connectExternalWallet: () => Promise<boolean>;
  swapAssets: (fromSymbol: string, toSymbol: string, amount: string) => Promise<void>;
  supplyAsset: (symbol: string, amount: string) => Promise<void>;
  withdrawAsset: (symbol: string, amount: number) => Promise<void>;
  mintTestNFT: () => void;
  userProfile: {
    email: string | null;
    isEmailVerified: boolean;
    socials: {
      twitter: string | null;
      discord: string | null;
    };
    isIdentityVerified: boolean;
  };
  verifyEmail: (email: string) => void;
  verifySocial: (platform: 'twitter' | 'discord', handle: string) => void;
  virtualCards: VirtualCard[];
  liquidityPools: LiquidityPool[];
  createVirtualCard: (name: string, type: 'visa' | 'mastercard') => void;
  addLiquidity: (tokenA: string, tokenB: string, amountA: string, amountB: string, lock?: boolean, burn?: boolean) => void;
  removeLiquidity: (poolId: string) => void;
  verifyPassword: (password: string) => Promise<boolean>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [address, setAddress] = useState<string>('');
  const [wallet, setWallet] = useState<ethers.Wallet | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [lendingPositions, setLendingPositions] = useState<LendingPosition[]>([]);
  const [virtualCards, setVirtualCards] = useState<VirtualCard[]>([]);
  const [liquidityPools, setLiquidityPools] = useState<LiquidityPool[]>([]);
  const [userProfile, setUserProfile] = useState({
    email: null as string | null,
    isEmailVerified: false,
    socials: {
      twitter: null as string | null,
      discord: null as string | null,
    },
    isIdentityVerified: false,
  });
  const [isLocked, setIsLocked] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [encryptedWallet, setEncryptedWallet] = useState<string | null>(localStorage.getItem('fluid_wallet_v1'));

  const totalValue = assets.reduce((acc, asset) => acc + asset.value, 0);

  const refreshBalances = useCallback(async () => {
    if (!address) return;

    try {
      const ethBalance = await getEthBalance(address);
      const ethPrice = 2450.20; 

      // Mocking some ERC20 balances for the demo
      // In a real app, we would use getTokenBalance for each tracked token
      const newAssets: Asset[] = [
        {
          id: 'eth-mainnet',
          name: 'Ethereum',
          symbol: 'ETH',
          balance: parseFloat(ethBalance),
          price: ethPrice,
          value: parseFloat(ethBalance) * ethPrice,
          change24h: 2.4,
          icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/eth.png',
          chain: 'ethereum'
        },
        {
          id: 'usdc-mainnet',
          name: 'USD Coin',
          symbol: 'USDC',
          balance: 1250.50, // Mocked
          price: 1.00,
          value: 1250.50,
          change24h: 0.01,
          icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/usdc.png',
          chain: 'ethereum'
        },
        {
          id: 'link-mainnet',
          name: 'Chainlink',
          symbol: 'LINK',
          balance: 45.0, // Mocked
          price: 18.40,
          value: 45.0 * 18.40,
          change24h: -1.2,
          icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/link.png',
          chain: 'ethereum'
        }
      ];
      setAssets(newAssets);
    } catch (error) {
      console.error('Failed to refresh balances:', error);
    }
  }, [address]);

  useEffect(() => {
    if (encryptedWallet) {
      setIsInitialized(true);
      // Try to extract address from encrypted JSON if possible, or wait for unlock
      try {
        const parsed = JSON.parse(encryptedWallet);
        if (parsed.address) setAddress('0x' + parsed.address);
      } catch (e) {}
    }
  }, [encryptedWallet]);

  useEffect(() => {
    if (address && !isLocked) {
      refreshBalances();
      const interval = setInterval(refreshBalances, 60000);
      return () => clearInterval(interval);
    }
  }, [address, isLocked, refreshBalances]);

  const initialize = (walletJson: string) => {
    localStorage.setItem('fluid_wallet_v1', walletJson);
    setEncryptedWallet(walletJson);
    setIsInitialized(true);
  };

  const unlock = async (password: string) => {
    if (!encryptedWallet) return false;

    try {
      toast.loading('Decrypting wallet...');
      const decryptedWallet = await ethers.Wallet.fromEncryptedJson(encryptedWallet, password);
      const connectedWallet = decryptedWallet.connect(provider);
      setWallet(connectedWallet);
      setAddress(connectedWallet.address);
      setIsLocked(false);
      toast.dismiss();
      toast.success('Wallet unlocked');
      return true;
    } catch (error) {
      toast.dismiss();
      toast.error('Invalid password');
      return false;
    }
  };

  const lock = () => {
    setWallet(null);
    setIsLocked(true);
  };

  const resetWallet = () => {
    localStorage.removeItem('fluid_wallet_v1');
    setEncryptedWallet(null);
    setIsInitialized(false);
    setAddress('');
    setWallet(null);
    setIsLocked(true);
    window.location.reload();
  };

  const sendAsset = async (to: string, amount: string) => {
    if (!wallet) throw new Error('Wallet not unlocked');

    try {
      toast.loading('Sending transaction...');
      const tx = await wallet.sendTransaction({
        to,
        value: ethers.parseEther(amount)
      });
      
      const newTx: Transaction = {
        id: tx.hash,
        type: 'send',
        asset: 'ETH',
        amount: parseFloat(amount),
        status: 'pending',
        timestamp: new Date().toISOString(),
        hash: tx.hash,
        to
      };
      setTransactions(prev => [newTx, ...prev]);

      await tx.wait();
      toast.dismiss();
      toast.success('Transaction confirmed');
      
      setTransactions(prev => prev.map(t => t.id === tx.hash ? { ...t, status: 'completed' } : t));
      refreshBalances();
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || 'Transaction failed');
      throw error;
    }
  };

  const connectExternalWallet = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        toast.loading('Connecting to external wallet...');
        const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
        const signer = await browserProvider.getSigner();
        const address = await signer.getAddress();
        
        setAddress(address);
        setIsLocked(false);
        setIsInitialized(true);
        
        toast.dismiss();
        toast.success('Connected to ' + address.slice(0, 6) + '...');
        return true;
      } catch (error) {
        toast.dismiss();
        toast.error('Connection failed');
        return false;
      }
    } else {
      toast.error('No Ethereum provider found. Please install MetaMask.');
      return false;
    }
  };

  const swapAssets = async (fromSymbol: string, toSymbol: string, amount: string) => {
    try {
      toast.loading(`Swapping ${amount} ${fromSymbol} to ${toSymbol}...`);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const fromAsset = assets.find(a => a.symbol === fromSymbol);
      const toAsset = assets.find(a => a.symbol === toSymbol);
      
      if (!fromAsset || !toAsset) throw new Error('Asset not found');
      if (fromAsset.balance < parseFloat(amount)) throw new Error('Insufficient balance');

      const rate = fromAsset.price / toAsset.price;
      const receiveAmount = parseFloat(amount) * rate * 0.995; // 0.5% slippage/fee

      setAssets(prev => prev.map(a => {
        if (a.symbol === fromSymbol) return { ...a, balance: a.balance - parseFloat(amount), value: (a.balance - parseFloat(amount)) * a.price };
        if (a.symbol === toSymbol) return { ...a, balance: a.balance + receiveAmount, value: (a.balance + receiveAmount) * a.price };
        return a;
      }));

      const newTx: Transaction = {
        id: Math.random().toString(36).substring(7),
        type: 'swap',
        asset: `${fromSymbol}/${toSymbol}`,
        amount: parseFloat(amount),
        status: 'completed',
        timestamp: new Date().toISOString(),
        hash: '0x' + Math.random().toString(16).substring(2, 66),
      };
      setTransactions(prev => [newTx, ...prev]);

      toast.dismiss();
      toast.success(`Successfully swapped ${amount} ${fromSymbol}`);
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || 'Swap failed');
    }
  };

  const supplyAsset = async (symbol: string, amount: string) => {
    try {
      toast.loading(`Supplying ${amount} ${symbol} to Aave...`);
      await new Promise(resolve => setTimeout(resolve, 1500));

      const asset = assets.find(a => a.symbol === symbol);
      if (!asset || asset.balance < parseFloat(amount)) throw new Error('Insufficient balance');

      setAssets(prev => prev.map(a => 
        a.symbol === symbol ? { ...a, balance: a.balance - parseFloat(amount), value: (a.balance - parseFloat(amount)) * a.price } : a
      ));

      const existingPos = lendingPositions.find(p => p.asset === symbol);
      if (existingPos) {
        setLendingPositions(prev => prev.map(p => 
          p.asset === symbol ? { ...p, supplied: p.supplied + parseFloat(amount) } : p
        ));
      } else {
        setLendingPositions(prev => [...prev, {
          protocol: 'Aave V3',
          asset: symbol,
          supplied: parseFloat(amount),
          borrowed: 0,
          apy: 3.2,
          healthFactor: 2.45
        }]);
      }

      toast.dismiss();
      toast.success(`Supplied ${amount} ${symbol}`);
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || 'Supply failed');
    }
  };

  const withdrawAsset = async (symbol: string, amount: number) => {
    try {
      toast.loading(`Withdrawing ${amount} ${symbol} from Aave...`);
      await new Promise(resolve => setTimeout(resolve, 1500));

      const position = lendingPositions.find(p => p.asset === symbol);
      if (!position || position.supplied < amount) throw new Error('Insufficient supplied balance');

      setAssets(prev => prev.map(a => 
        a.symbol === symbol ? { ...a, balance: a.balance + amount, value: (a.balance + amount) * a.price } : a
      ));

      setLendingPositions(prev => prev.map(p => 
        p.asset === symbol ? { ...p, supplied: p.supplied - amount } : p
      ).filter(p => p.supplied > 0));

      toast.dismiss();
      toast.success(`Withdrawn ${amount} ${symbol}`);
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.message || 'Withdraw failed');
    }
  };

  const mintTestNFT = () => {
    const id = Math.floor(Math.random() * 10000).toString();
    const newNFT: NFT = {
      id,
      name: `Fluid Member #${id}`,
      collection: 'Fluid Early Adopters',
      image: `https://picsum.photos/seed/${id}/400/400`,
      floorPrice: 0.05,
      chain: 'Ethereum'
    };
    setNfts(prev => [newNFT, ...prev]);
    toast.success('Test NFT minted to your wallet!');
  };

  const createVirtualCard = (name: string, type: 'visa' | 'mastercard') => {
    const generateNumber = () => Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
    const newCard: VirtualCard = {
      id: Math.random().toString(36).substring(7),
      cardNumber: generateNumber(),
      expiry: '12/28',
      cvv: Math.floor(Math.random() * 900 + 100).toString(),
      cardholderName: name,
      balance: 0,
      status: 'active',
      type,
      color: ['bg-blue-600', 'bg-purple-600', 'bg-zinc-800', 'bg-emerald-600'][Math.floor(Math.random() * 4)]
    };
    setVirtualCards(prev => [...prev, newCard]);
    toast.success('Virtual card created successfully!');
  };

  const addLiquidity = (tokenA: string, tokenB: string, amountA: string, amountB: string, lock: boolean = false, burn: boolean = false) => {
    try {
      const assetA = assets.find(a => a.symbol === tokenA);
      const assetB = assets.find(a => a.symbol === tokenB);
      
      if (!assetA || !assetB) throw new Error('Assets not found');
      if (assetA.balance < parseFloat(amountA) || assetB.balance < parseFloat(amountB)) throw new Error('Insufficient balance');

      setAssets(prev => prev.map(a => {
        if (a.symbol === tokenA) return { ...a, balance: a.balance - parseFloat(amountA), value: (a.balance - parseFloat(amountA)) * a.price };
        if (a.symbol === tokenB) return { ...a, balance: a.balance - parseFloat(amountB), value: (a.balance - parseFloat(amountB)) * a.price };
        return a;
      }));

      const newPool: LiquidityPool = {
        id: Math.random().toString(36).substring(7),
        pair: `${tokenA}/${tokenB}`,
        tokenA,
        tokenB,
        amountA: parseFloat(amountA),
        amountB: parseFloat(amountB),
        share: 0.05, // Mock share
        apy: 12.5,
        isLocked: lock,
        isBurned: burn
      };
      
      setLiquidityPools(prev => [...prev, newPool]);
      toast.success(`Liquidity added to ${tokenA}/${tokenB}${lock ? ' (Locked)' : ''}${burn ? ' (Burned)' : ''}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add liquidity');
    }
  };

  const removeLiquidity = (poolId: string) => {
    const pool = liquidityPools.find(p => p.id === poolId);
    if (!pool) return;
    if (pool.isLocked || pool.isBurned) {
      toast.error('Cannot remove locked or burned liquidity');
      return;
    }

    setAssets(prev => prev.map(a => {
      if (a.symbol === pool.tokenA) return { ...a, balance: a.balance + pool.amountA, value: (a.balance + pool.amountA) * a.price };
      if (a.symbol === pool.tokenB) return { ...a, balance: a.balance + pool.amountB, value: (a.balance + pool.amountB) * a.price };
      return a;
    }));

    setLiquidityPools(prev => prev.filter(p => p.id !== poolId));
    toast.success('Liquidity removed');
  };

  const verifyEmail = (email: string) => {
    setUserProfile(prev => ({ ...prev, email, isEmailVerified: true }));
    toast.success('Email verified successfully!');
  };

  const verifySocial = (platform: 'twitter' | 'discord', handle: string) => {
    setUserProfile(prev => ({
      ...prev,
      socials: { ...prev.socials, [platform]: handle }
    }));
    toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} connected!`);
  };

  const verifyPassword = async (password: string) => {
    if (!encryptedWallet) return false;
    try {
      await ethers.Wallet.fromEncryptedJson(encryptedWallet, password);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <WalletContext.Provider value={{
      address,
      assets,
      transactions,
      nfts,
      lendingPositions,
      virtualCards,
      liquidityPools,
      userProfile,
      totalValue,
      isLocked,
      isInitialized,
      mnemonic: wallet?.mnemonic?.phrase || null,
      unlock,
      lock,
      resetWallet,
      initialize,
      sendAsset,
      refreshBalances,
      connectExternalWallet,
      swapAssets,
      supplyAsset,
      withdrawAsset,
      mintTestNFT,
      createVirtualCard,
      addLiquidity,
      removeLiquidity,
      verifyEmail,
      verifySocial,
      verifyPassword
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
