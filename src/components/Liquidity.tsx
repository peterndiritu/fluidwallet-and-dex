import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from './WalletProvider';
import { Plus, Droplets, Lock, Flame, Info, ChevronDown, Trash2, TrendingUp, Percent } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export const Liquidity: React.FC = () => {
  const { assets, liquidityPools, addLiquidity, removeLiquidity } = useWallet();
  const [tokenA, setTokenA] = useState(assets[0] || { symbol: 'ETH', icon: '' });
  const [tokenB, setTokenB] = useState(assets[1] || { symbol: 'USDC', icon: '' });
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [isBurned, setIsBurned] = useState(false);

  const handleAdd = () => {
    if (!amountA || !amountB) return;
    addLiquidity(tokenA.symbol, tokenB.symbol, amountA, amountB, isLocked, isBurned);
    setAmountA('');
    setAmountB('');
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Yield Generation</span>
          <h2 className="text-4xl font-bold tracking-tighter">Liquidity Pools</h2>
        </div>
        <Dialog>
          <DialogTrigger render={<Button className="h-12 px-6 gap-2 bg-primary text-primary-foreground font-bold rounded-xl" />}>
            <Plus className="h-4 w-4" /> Add Liquidity
          </DialogTrigger>
          <DialogContent className="glass-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Provide Liquidity</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Token A</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="0.0" 
                      value={amountA}
                      onChange={(e) => setAmountA(e.target.value)}
                      className="bg-secondary/50 border-border h-12"
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="outline" className="h-12 w-32 border-border" />}>
                        <img src={tokenA.icon} alt={tokenA.symbol} className="w-4 h-4 mr-2 rounded-full" referrerPolicy="no-referrer" />
                        {tokenA.symbol}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="glass-card border-border">
                        {assets.map(a => (
                          <DropdownMenuItem key={a.id} onClick={() => setTokenA(a)}>
                            {a.symbol}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="flex justify-center -my-2">
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <Label>Token B</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="0.0" 
                      value={amountB}
                      onChange={(e) => setAmountB(e.target.value)}
                      className="bg-secondary/50 border-border h-12"
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="outline" className="h-12 w-32 border-border" />}>
                        <img src={tokenB.icon} alt={tokenB.symbol} className="w-4 h-4 mr-2 rounded-full" referrerPolicy="no-referrer" />
                        {tokenB.symbol}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="glass-card border-border">
                        {assets.map(a => (
                          <DropdownMenuItem key={a.id} onClick={() => setTokenB(a)}>
                            {a.symbol}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 bg-secondary/30 rounded-xl border border-border">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-bold">Lock Liquidity</Label>
                      <Lock className="h-3 w-3 text-blue-500" />
                    </div>
                    <p className="text-[10px] text-muted-foreground">Prevent removal for 12 months</p>
                  </div>
                  <Switch checked={isLocked} onCheckedChange={setIsLocked} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-bold">Burn Liquidity</Label>
                      <Flame className="h-3 w-3 text-red-500" />
                    </div>
                    <p className="text-[10px] text-muted-foreground">Permanently lock liquidity (Permanent)</p>
                  </div>
                  <Switch checked={isBurned} onCheckedChange={setIsBurned} />
                </div>
              </div>

              <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Estimated APR</span>
                  <span className="text-green-500 font-bold">12.45%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Pool Share</span>
                  <span className="font-bold">0.05%</span>
                </div>
              </div>

              <Button 
                className="w-full h-12 font-bold" 
                onClick={handleAdd}
                disabled={!amountA || !amountB}
              >
                Supply Liquidity
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <TrendingUp className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <div className="text-2xl font-bold">$12.4M</div>
            <div className="text-xs text-muted-foreground">Total Value Locked</div>
          </div>
        </Card>
        <Card className="glass-card border-none p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Percent className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <div className="text-2xl font-bold">14.2%</div>
            <div className="text-xs text-muted-foreground">Average Pool APY</div>
          </div>
        </Card>
        <Card className="glass-card border-none p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl">
            <Droplets className="h-6 w-6 text-purple-500" />
          </div>
          <div>
            <div className="text-2xl font-bold">24</div>
            <div className="text-xs text-muted-foreground">Active Pairs</div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg">Your Positions</h3>
        {liquidityPools.length === 0 ? (
          <Card className="glass-card border-dashed border-2 border-border p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 bg-secondary/50 rounded-full">
              <Droplets className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-lg">No active positions</h3>
              <p className="text-sm text-muted-foreground max-w-xs">Provide liquidity to earn trading fees from decentralized exchanges.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liquidityPools.map(pool => (
              <Card key={pool.id} className="glass-card border-none p-6 rounded-2xl space-y-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <div className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center font-bold text-xs">
                        {pool.tokenA[0]}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center font-bold text-xs">
                        {pool.tokenB[0]}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold">{pool.pair}</h4>
                      <div className="flex gap-2 mt-1">
                        {pool.isLocked && <Badge variant="outline" className="text-[9px] bg-blue-500/10 text-blue-500 border-blue-500/20"><Lock className="h-2 w-2 mr-1" /> Locked</Badge>}
                        {pool.isBurned && <Badge variant="outline" className="text-[9px] bg-red-500/10 text-red-500 border-red-500/20"><Flame className="h-2 w-2 mr-1" /> Burned</Badge>}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-500">{pool.apy}% APY</div>
                    <div className="text-[10px] text-muted-foreground">Fees Earned: $12.45</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/30 rounded-xl">
                  <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground uppercase">Pooled {pool.tokenA}</span>
                    <div className="font-bold">{pool.amountA.toFixed(4)}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground uppercase">Pooled {pool.tokenB}</span>
                    <div className="font-bold">{pool.amountB.toFixed(4)}</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1 rounded-xl h-11 border-border"
                    onClick={() => removeLiquidity(pool.id)}
                    disabled={pool.isLocked || pool.isBurned}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Remove
                  </Button>
                  <Button className="flex-1 rounded-xl h-11 bg-primary text-primary-foreground font-bold">
                    <Plus className="h-4 w-4 mr-2" /> Add More
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
