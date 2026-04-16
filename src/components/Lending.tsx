import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from './WalletProvider';
import { TrendingUp, ShieldCheck, Zap, Info, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export const Lending: React.FC = () => {
  const { lendingPositions, assets, supplyAsset, withdrawAsset } = useWallet();
  const [supplyAmount, setSupplyAmount] = React.useState('');
  const [selectedAsset, setSelectedAsset] = React.useState(assets[0]);

  const handleSupply = async () => {
    if (!supplyAmount || parseFloat(supplyAmount) <= 0) return;
    await supplyAsset(selectedAsset.symbol, supplyAmount);
    setSupplyAmount('');
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Lending & Borrowing</span>
          <h2 className="text-4xl font-bold tracking-tighter">Yield Markets</h2>
        </div>
        <Dialog>
          <DialogTrigger render={<Button className="h-12 px-6 gap-2 bg-primary text-primary-foreground font-bold rounded-xl" />}>
            <Zap className="h-4 w-4" /> Supply Assets
          </DialogTrigger>
          <DialogContent className="glass-card border-border">
            <DialogHeader>
              <DialogTitle>Supply to Aave V3</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Asset</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="outline" className="w-full h-12 justify-between border-border" />}>
                    <div className="flex items-center gap-2">
                      <img src={selectedAsset.icon} alt={selectedAsset.symbol} className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />
                      {selectedAsset.symbol}
                    </div>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="glass-card border-border w-[calc(100vw-2rem)] max-w-sm">
                    {assets.map(asset => (
                      <DropdownMenuItem key={asset.id} onClick={() => setSelectedAsset(asset)}>
                        <img src={asset.icon} alt={asset.symbol} className="w-4 h-4 mr-2 rounded-full" referrerPolicy="no-referrer" />
                        {asset.symbol} (Balance: {asset.balance.toFixed(4)})
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input 
                  type="number" 
                  placeholder="0.0" 
                  value={supplyAmount}
                  onChange={(e) => setSupplyAmount(e.target.value)}
                  className="bg-secondary/50 border-border h-12"
                />
              </div>
              <Button 
                className="w-full h-12 font-bold" 
                onClick={handleSupply}
                disabled={!supplyAmount || parseFloat(supplyAmount) <= 0}
              >
                Confirm Supply
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Lending Overview</h3>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-secondary/30 border border-border">
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Total Supplied</div>
                <div className="text-2xl font-bold">$5,175.30</div>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 border border-border">
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Net APY</div>
                <div className="text-2xl font-bold text-green-500">3.2%</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  Health Factor <Info className="h-3 w-3" />
                </span>
                <span className="text-green-500 font-bold">2.45</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-[80%]" />
              </div>
              <p className="text-[10px] text-muted-foreground">Liquidation risk is low. Maintain above 1.0.</p>
            </div>
          </div>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Zap className="h-5 w-5 text-yellow-500" />
            <h3 className="font-bold">Borrowing</h3>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-secondary/30 border border-border">
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Total Borrowed</div>
                <div className="text-2xl font-bold">$1,725.10</div>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 border border-border">
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Borrow Power Used</div>
                <div className="text-2xl font-bold text-yellow-500">33.3%</div>
              </div>
            </div>
            <Button className="w-full h-12 bg-secondary hover:bg-secondary/80 rounded-xl font-bold">Manage Borrowing</Button>
          </div>
        </Card>
      </div>

      <Card className="glass-card border-none rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="font-bold">Active Positions</h3>
        </div>
        <div className="divide-y divide-border">
          {lendingPositions.length === 0 ? (
            <div className="p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="font-bold">No Active Positions</p>
                <p className="text-sm text-muted-foreground">Supply assets to Aave or Compound to start earning yield.</p>
              </div>
              <Button variant="outline" className="rounded-xl">Explore Markets</Button>
            </div>
          ) : (
            lendingPositions.map((pos, i) => (
              <div key={i} className="flex items-center justify-between p-6 hover:bg-secondary/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold">{pos.protocol}</div>
                    <div className="text-xs text-muted-foreground">{pos.asset} Market</div>
                  </div>
                </div>
                <div className="flex gap-12 text-right items-center">
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Supplied</div>
                    <div className="font-bold">{pos.supplied} {pos.asset}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">APY</div>
                    <div className="font-bold text-green-500">{pos.apy}%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="rounded-lg h-9 px-4"
                      onClick={() => withdrawAsset(pos.asset, pos.supplied)}
                    >
                      Withdraw
                    </Button>
                    <Button 
                      size="sm" 
                      className="rounded-lg h-9 px-4"
                      onClick={() => {
                        setSelectedAsset(assets.find(a => a.symbol === pos.asset) || assets[0]);
                        // This would ideally open the supply dialog with this asset selected
                        // For now, we'll just trigger a supply of 1 unit for demo if they click it
                        supplyAsset(pos.asset, "1");
                      }}
                    >
                      Supply
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
