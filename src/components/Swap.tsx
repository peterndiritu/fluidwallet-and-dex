import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWallet } from './WalletProvider';
import { ArrowDown, Settings, RefreshCw, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export const Swap: React.FC = () => {
  const { assets, swapAssets } = useWallet();
  const [fromAsset, setFromAsset] = useState(assets[0] || { symbol: 'ETH', balance: 0, price: 0, icon: '' });
  const [toAsset, setToAsset] = useState(assets[1] || { symbol: 'USDC', balance: 0, price: 0, icon: '' });
  const [amount, setAmount] = useState('');

  const estimatedOutput = amount ? (parseFloat(amount) * (fromAsset.price / toAsset.price) * 0.995).toFixed(6) : '0';

  const handleSwap = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    await swapAssets(fromAsset.symbol, toAsset.symbol, amount);
    setAmount('');
  };

  const switchAssets = () => {
    setFromAsset(toAsset);
    setToAsset(fromAsset);
  };

  return (
    <div className="flex items-center justify-center p-6 min-h-[calc(100vh-100px)]">
      <Card className="w-full max-w-md bg-background border border-border p-5 rounded-[20px] shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold">Quick Swap</h2>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-secondary p-4 rounded-xl border border-border space-y-2">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>You Pay</span>
              <span>Balance: {fromAsset.balance.toFixed(4)}</span>
            </div>
            <div className="flex justify-between items-center">
              <input 
                type="number" 
                placeholder="0.0" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-transparent border-none text-2xl font-bold focus:outline-none w-full"
              />
              <DropdownMenu>
                <DropdownMenuTrigger render={<div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-lg border border-border cursor-pointer">
                  <img src={fromAsset.icon} alt={fromAsset.symbol} className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />
                  <span className="font-bold text-sm">{fromAsset.symbol}</span>
                </div>} />
                <DropdownMenuContent className="glass-card border-border">
                  {assets.map(asset => (
                    <DropdownMenuItem key={asset.id} onClick={() => setFromAsset(asset)}>
                      <img src={asset.icon} alt={asset.symbol} className="w-4 h-4 mr-2 rounded-full" referrerPolicy="no-referrer" />
                      {asset.symbol}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex justify-center -my-4 relative z-10">
            <Button variant="secondary" size="icon" className="rounded-full border-4 border-background h-10 w-10 bg-secondary" onClick={switchAssets}>
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>

          <div className="bg-secondary p-4 rounded-xl border border-border space-y-2">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>You Receive</span>
              <span>Est. {estimatedOutput}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-2xl font-bold text-muted-foreground">{estimatedOutput}</div>
              <DropdownMenu>
                <DropdownMenuTrigger render={<div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-lg border border-border cursor-pointer">
                  <img src={toAsset.icon} alt={toAsset.symbol} className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />
                  <span className="font-bold text-sm">{toAsset.symbol}</span>
                </div>} />
                <DropdownMenuContent className="glass-card border-border">
                  {assets.map(asset => (
                    <DropdownMenuItem key={asset.id} onClick={() => setToAsset(asset)}>
                      <img src={asset.icon} alt={asset.symbol} className="w-4 h-4 mr-2 rounded-full" referrerPolicy="no-referrer" />
                      {asset.symbol}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-xl bg-secondary/30 space-y-2 text-[11px] text-muted-foreground">
          <div className="flex justify-between">
            <span>Price</span>
            <span className="text-foreground font-medium">1 {fromAsset.symbol} = {(fromAsset.price / toAsset.price).toFixed(4)} {toAsset.symbol}</span>
          </div>
          <div className="flex justify-between">
            <span className="flex items-center gap-1">Slippage Tolerance <Info className="h-3 w-3" /></span>
            <span className="text-primary font-bold">0.5%</span>
          </div>
          <div className="flex justify-between">
            <span>Network Fee</span>
            <span className="text-foreground">~$4.20</span>
          </div>
        </div>

        <Button 
          className="w-full h-14 mt-6 text-lg font-bold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
          onClick={handleSwap}
          disabled={!amount || parseFloat(amount) <= 0}
        >
          Review Swap
        </Button>

        <div className="flex justify-center gap-2 mt-4">
          <Badge variant="outline" className="text-[9px] border-border text-muted-foreground">Uniswap V3</Badge>
          <Badge variant="outline" className="text-[9px] border-border text-muted-foreground">SushiSwap</Badge>
          <Badge variant="outline" className="text-[9px] border-primary/20 text-primary">Cross-Chain Bridge</Badge>
        </div>
      </Card>
    </div>
  );
};
