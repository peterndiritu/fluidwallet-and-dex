import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from './WalletProvider';
import { Plus, CreditCard, Shield, Zap, MoreHorizontal, Eye, EyeOff, Lock } from 'lucide-react';
import { Logo } from './Logo';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export const Cards: React.FC = () => {
  const { virtualCards, createVirtualCard } = useWallet();
  const [cardName, setCardName] = useState('');
  const [cardType, setCardType] = useState<'visa' | 'mastercard'>('visa');
  const [showNumbers, setShowNumbers] = useState<Record<string, boolean>>({});

  const handleCreate = () => {
    if (!cardName) return;
    createVirtualCard(cardName, cardType);
    setCardName('');
  };

  const toggleShow = (id: string) => {
    setShowNumbers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Spending Power</span>
          <h2 className="text-4xl font-bold tracking-tighter">Virtual Cards</h2>
        </div>
        <Dialog>
          <DialogTrigger render={<Button className="h-12 px-6 gap-2 bg-primary text-primary-foreground font-bold rounded-xl" />}>
            <Plus className="h-4 w-4" /> Create New Card
          </DialogTrigger>
          <DialogContent className="glass-card border-border">
            <DialogHeader>
              <DialogTitle>Create Virtual Card</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Cardholder Name</Label>
                <Input 
                  placeholder="Enter name" 
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="bg-secondary/50 border-border h-12"
                />
              </div>
              <div className="space-y-3">
                <Label>Card Network</Label>
                <RadioGroup value={cardType} onValueChange={(v: any) => setCardType(v)} className="grid grid-cols-2 gap-4">
                  <div className={`flex items-center space-x-2 border border-border p-4 rounded-xl cursor-pointer transition-colors ${cardType === 'visa' ? 'bg-primary/10 border-primary' : 'bg-secondary/30'}`} onClick={() => setCardType('visa')}>
                    <RadioGroupItem value="visa" id="visa" className="sr-only" />
                    <Label htmlFor="visa" className="flex-1 cursor-pointer font-bold">Visa</Label>
                  </div>
                  <div className={`flex items-center space-x-2 border border-border p-4 rounded-xl cursor-pointer transition-colors ${cardType === 'mastercard' ? 'bg-primary/10 border-primary' : 'bg-secondary/30'}`} onClick={() => setCardType('mastercard')}>
                    <RadioGroupItem value="mastercard" id="mastercard" className="sr-only" />
                    <Label htmlFor="mastercard" className="flex-1 cursor-pointer font-bold">Mastercard</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="p-4 bg-secondary/30 rounded-xl space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Issuance Fee</span>
                  <span className="font-bold">$0.00</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Monthly Fee</span>
                  <span className="font-bold">$0.00</span>
                </div>
              </div>
              <Button 
                className="w-full h-12 font-bold" 
                onClick={handleCreate}
                disabled={!cardName}
              >
                Issue Card
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {virtualCards.length === 0 ? (
        <Card className="glass-card border-dashed border-2 border-border p-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 bg-secondary/50 rounded-full">
            <CreditCard className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-lg">No active cards</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Create a virtual card to spend your crypto assets anywhere Visa or Mastercard is accepted.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {virtualCards.map(card => (
            <Card key={card.id} className={`${card.color} border-none p-6 rounded-[24px] text-white shadow-xl relative overflow-hidden group h-56 flex flex-col justify-between`}>
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Zap className="w-32 h-32" />
              </div>
              
              <div className="flex justify-between items-start relative z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Logo className="w-5 h-5 text-white" />
                    <span className="text-[10px] uppercase tracking-widest opacity-70">Fluid Spend</span>
                  </div>
                  <h3 className="font-bold text-lg">{card.cardholderName}</h3>
                </div>
                <div className="h-8 w-12 bg-white/20 rounded flex items-center justify-center font-bold italic">
                  {card.type === 'visa' ? 'VISA' : 'MC'}
                </div>
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="text-xl font-mono tracking-[0.2em]">
                    {showNumbers[card.id] 
                      ? card.cardNumber.match(/.{1,4}/g)?.join(' ') 
                      : `•••• •••• •••• ${card.cardNumber.slice(-4)}`}
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-white/20 text-white" onClick={() => toggleShow(card.id)}>
                    {showNumbers[card.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </Button>
                </div>
                
                <div className="flex gap-8 text-xs">
                  <div className="space-y-1">
                    <span className="opacity-70 uppercase text-[8px]">Expiry</span>
                    <div className="font-mono">{card.expiry}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="opacity-70 uppercase text-[8px]">CVV</span>
                    <div className="font-mono">{showNumbers[card.id] ? card.cvv : '•••'}</div>
                  </div>
                  <div className="space-y-1 ml-auto text-right">
                    <span className="opacity-70 uppercase text-[8px]">Balance</span>
                    <div className="font-bold">${card.balance.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 right-4 flex gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-white/20 text-white">
                  <Lock className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-white/20 text-white">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl space-y-4">
          <div className="p-3 bg-blue-500/10 rounded-xl w-fit">
            <Shield className="h-6 w-6 text-blue-500" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold">Secure Spending</h4>
            <p className="text-xs text-muted-foreground">Your card details are encrypted and only visible when you authorize with your password.</p>
          </div>
        </Card>
        <Card className="glass-card border-none p-6 rounded-2xl space-y-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl w-fit">
            <Zap className="h-6 w-6 text-emerald-500" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold">Instant Funding</h4>
            <p className="text-xs text-muted-foreground">Top up your card instantly using any of your crypto assets at real-time market rates.</p>
          </div>
        </Card>
        <Card className="glass-card border-none p-6 rounded-2xl space-y-4">
          <div className="p-3 bg-purple-500/10 rounded-xl w-fit">
            <CreditCard className="h-6 w-6 text-purple-500" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold">Global Acceptance</h4>
            <p className="text-xs text-muted-foreground">Use your virtual card at millions of online merchants worldwide that accept major cards.</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
