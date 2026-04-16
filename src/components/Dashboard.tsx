import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from './WalletProvider';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  PieChart, 
  Activity, 
  Send, 
  Download, 
  Coins,
  ChevronDown,
  Copy,
  CreditCard,
  Droplets,
  Zap,
  User
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

const data = [
  { name: 'Mon', value: 32000 },
  { name: 'Tue', value: 35000 },
  { name: 'Wed', value: 33000 },
  { name: 'Thu', value: 38000 },
  { name: 'Fri', value: 42000 },
  { name: 'Sat', value: 41000 },
  { name: 'Sun', value: 43212 },
];

export const Dashboard: React.FC = () => {
  const { assets, totalValue, transactions, sendAsset, address } = useWallet();
  const [sendAmount, setSendAmount] = React.useState('');
  const [sendAddress, setSendAddress] = React.useState('');
  const [selectedAsset, setSelectedAsset] = React.useState(assets[0] || { symbol: 'ETH', icon: '' });

  const handleSend = async () => {
    if (!sendAddress || !sendAmount) return;
    await sendAsset(sendAddress, sendAmount);
    setSendAmount('');
    setSendAddress('');
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied to clipboard');
  };

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Total Portfolio Value</span>
          <div className="text-5xl font-bold tracking-tighter">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-sm font-semibold text-green-500">+ $4,291.12 (3.1%) past 24h</div>
        </div>
        <div className="flex gap-3">
          <Dialog>
            <DialogTrigger render={<Button className="h-12 px-6 gap-2 bg-primary text-primary-foreground font-bold rounded-xl" />}>
              <Send className="h-4 w-4" /> Send
            </DialogTrigger>
            <DialogContent className="glass-card border-border">
              <DialogHeader>
                <DialogTitle>Send Assets</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Asset</Label>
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
                  <Label>Recipient Address</Label>
                  <Input 
                    placeholder="0x..." 
                    value={sendAddress}
                    onChange={(e) => setSendAddress(e.target.value)}
                    className="bg-secondary/50 border-border h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      placeholder="0.0" 
                      value={sendAmount}
                      onChange={(e) => setSendAmount(e.target.value)}
                      className="bg-secondary/50 border-border pr-16 h-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">{selectedAsset.symbol}</span>
                  </div>
                </div>
                <Button 
                  className="w-full h-12 font-bold" 
                  onClick={handleSend}
                  disabled={!sendAddress || !sendAmount}
                >
                  Confirm Send
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger render={<Button variant="secondary" className="h-12 px-6 gap-2 rounded-xl" />}>
              <Download className="h-4 w-4" /> Receive
            </DialogTrigger>
            <DialogContent className="glass-card border-border">
              <DialogHeader>
                <DialogTitle>Receive Assets</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col items-center justify-center space-y-6 py-8">
                <div className="p-4 bg-white rounded-2xl">
                  {/* Mock QR Code */}
                  <div className="w-48 h-48 bg-black flex items-center justify-center rounded-lg">
                    <div className="grid grid-cols-4 gap-1 p-2 bg-white w-40 h-40">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div key={i} className={`w-full h-full ${Math.random() > 0.5 ? 'bg-black' : 'bg-white'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 w-full text-center">
                  <p className="text-sm text-muted-foreground">Your Ethereum Address</p>
                  <div className="flex items-center justify-center gap-2 p-3 bg-secondary/50 rounded-xl border border-border font-mono text-xs break-all">
                    {address}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyAddress}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">
                  Only send Ethereum (ETH) and ERC-20 tokens to this address. Sending other assets may result in permanent loss.
                </p>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline" className="h-12 px-6 gap-2 border-primary/20 text-primary rounded-xl">
            <Coins className="h-4 w-4" /> Buy
          </Button>
          <Button variant="outline" className="h-12 px-6 gap-2 border-primary/20 text-primary rounded-xl" onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'cards' }))}>
            <CreditCard className="h-4 w-4" /> Card
          </Button>
          <Button variant="outline" className="h-12 px-6 gap-2 border-primary/20 text-primary rounded-xl" onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'liquidity' }))}>
            <Droplets className="h-4 w-4" /> Pool
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl bg-primary/5 border border-primary/10">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Fluid Pay</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Send crypto instantly to other Fluid users with zero fees using their Fluid ID or Email.</p>
          <div className="space-y-3">
            <div className="relative">
              <Input placeholder="Fluid ID or Email" className="bg-background/50 border-border h-10 pl-9 text-sm" />
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button className="w-full h-10 font-bold rounded-xl">Quick Transfer</Button>
          </div>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Fluid Earn</h3>
            <Badge className="bg-green-500/20 text-green-500 border-none text-[10px]">Hot</Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Put your idle assets to work and earn up to 12.5% APY on stablecoins.</p>
          <div className="flex items-center justify-between p-3 bg-background/50 rounded-xl border border-border mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold">USDC Pool</span>
            </div>
            <span className="text-xs font-bold text-green-500">12.5% APY</span>
          </div>
          <Button variant="secondary" className="w-full h-10 font-bold rounded-xl" onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'liquidity' }))}>Start Earning</Button>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">Portfolio Health</div>
          <div className="flex items-end gap-2">
            <div className="text-2xl font-bold text-green-500">2.84</div>
            <div className="text-[10px] text-muted-foreground mb-1">Safe</div>
          </div>
          <div className="mt-4 h-1.5 w-full bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-green-500 w-[85%]" />
          </div>
        </Card>
      </div>

      <Card className="glass-card border-none rounded-2xl overflow-hidden">
        <div className="grid grid-cols-4 px-6 py-4 border-b border-border text-[11px] text-muted-foreground uppercase tracking-wider">
          <div>Asset</div>
          <div className="text-right">Price</div>
          <div className="text-right">Balance</div>
          <div className="text-right">Allocation</div>
        </div>
        <div className="divide-y divide-border">
          {assets.map((asset) => (
            <div key={asset.id} className="grid grid-cols-4 px-6 py-5 items-center hover:bg-secondary/20 transition-colors">
              <div className="flex items-center gap-3">
                <img src={asset.icon} alt={asset.name} className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                <div>
                  <div className="font-bold text-sm">{asset.symbol}</div>
                  <div className="text-[11px] text-muted-foreground">{asset.name}</div>
                </div>
              </div>
              <div className="text-right text-sm font-medium">${asset.price.toLocaleString()}</div>
              <div className="text-right text-sm font-medium">{asset.balance.toLocaleString()} {asset.symbol}</div>
              <div className="text-right text-sm font-bold text-primary">
                {((asset.value / totalValue) * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="glass-card border-none rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Recent Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] text-muted-foreground uppercase tracking-wider border-b border-border">
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Asset</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Time</th>
                <th className="px-6 py-4 font-medium text-right">Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-secondary/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full ${tx.type === 'receive' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        {tx.type === 'receive' ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                      </div>
                      <span className="text-sm font-medium capitalize">{tx.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold">{tx.asset}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{tx.amount}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={tx.status === 'completed' ? 'default' : 'secondary'} className={`text-[10px] ${tx.status === 'completed' ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : ''}`}>
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-muted-foreground">{new Date(tx.timestamp).toLocaleTimeString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-xs font-mono text-muted-foreground group-hover:text-primary transition-colors cursor-pointer">{tx.hash}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
