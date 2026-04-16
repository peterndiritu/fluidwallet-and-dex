import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from './WalletProvider';
import { Shield, Lock, Fingerprint, Eye, EyeOff, AlertTriangle, CheckCircle2, Activity, Mail, Twitter, AlertCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export const Security: React.FC = () => {
  const { isLocked, lock, mnemonic, userProfile, verifyEmail, verifySocial, verifyPassword } = useWallet();
  const [showPhrase, setShowPhrase] = React.useState(false);
  const [emailInput, setEmailInput] = React.useState('');
  const [twitterInput, setTwitterInput] = React.useState('');
  const [authPassword, setAuthPassword] = React.useState('');
  const [isAuthed, setIsAuthed] = React.useState(false);

  const handleReveal = async () => {
    const isValid = await verifyPassword(authPassword);
    if (isValid) {
      setIsAuthed(true);
      setShowPhrase(true);
      setAuthPassword('');
    } else {
      toast.error('Incorrect password');
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Protection Layer</span>
          <h2 className="text-4xl font-bold tracking-tighter">Security Center</h2>
        </div>
        <div className="flex gap-3">
          <Badge variant="outline" className={`px-4 py-2 rounded-xl flex gap-2 ${userProfile.isEmailVerified ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
            {userProfile.isEmailVerified ? <Shield className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {userProfile.isEmailVerified ? 'Fully Protected' : 'Action Required'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Mail className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Email Verification</h3>
          </div>
          <div className="space-y-4">
            {userProfile.isEmailVerified ? (
              <div className="flex items-center gap-3 p-4 bg-green-500/5 border border-green-500/10 rounded-xl">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold">{userProfile.email}</p>
                  <p className="text-[10px] text-muted-foreground">Verified on April 16, 2026</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Input 
                  placeholder="Enter your email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="bg-secondary/50 border-border"
                />
                <Button className="w-full h-10 font-bold" onClick={() => verifyEmail(emailInput)}>
                  Verify Email
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Twitter className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Social Connection</h3>
          </div>
          <div className="space-y-4">
            {userProfile.socials.twitter ? (
              <div className="flex items-center gap-3 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                <Twitter className="h-5 w-5 text-blue-500" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold">@{userProfile.socials.twitter}</p>
                  <p className="text-[10px] text-muted-foreground">Connected</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Input 
                  placeholder="Twitter Handle" 
                  value={twitterInput}
                  onChange={(e) => setTwitterInput(e.target.value)}
                  className="bg-secondary/50 border-border"
                />
                <Button variant="outline" className="w-full h-10 font-bold border-border" onClick={() => verifySocial('twitter', twitterInput)}>
                  Connect Twitter
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Identity (KYC)</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-secondary/30 rounded-xl border border-border text-center space-y-2">
              <p className="text-xs text-muted-foreground">Verify your identity to increase spending limits and unlock all features.</p>
              <Button variant="secondary" className="w-full h-10 font-bold">Start Verification</Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Access Control</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-bold">Biometric Unlock</Label>
                <p className="text-[11px] text-muted-foreground">Use FaceID or Fingerprint to unlock</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-bold">Auto-Lock Timer</Label>
                <p className="text-[11px] text-muted-foreground">Lock wallet after 5 minutes of inactivity</p>
              </div>
              <Switch defaultChecked />
            </div>
            <Button variant="destructive" className="w-full h-12 font-bold rounded-xl" onClick={lock}>
              Lock Wallet Now
            </Button>
          </div>
        </Card>

        <Card className="glass-card border-none p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Fingerprint className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Recovery & Backup</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold">Seed Phrase</span>
                <Badge variant="outline" className="text-[10px] border-border">Backed Up</Badge>
              </div>
              
              <Dialog>
                <DialogTrigger render={<Button variant="outline" size="sm" className="w-full h-10 gap-2 rounded-lg border-border" />}>
                  <Eye className="h-4 w-4" /> View Recovery Phrase
                </DialogTrigger>
                <DialogContent className="glass-card border-border">
                  <DialogHeader>
                    <DialogTitle>Your Recovery Phrase</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6 py-6">
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-3">
                      <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                      <p className="text-xs text-red-500">
                        Never share your recovery phrase with anyone. Anyone with this phrase can take your assets forever.
                      </p>
                    </div>
                    
                    {!isAuthed ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm font-bold">Enter Wallet Password</Label>
                          <Input 
                            type="password" 
                            placeholder="••••••••" 
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            className="bg-secondary/50 border-border"
                          />
                        </div>
                        <Button className="w-full h-12 font-bold" onClick={handleReveal}>
                          Authenticate to View
                        </Button>
                      </div>
                    ) : (
                      <div className="relative group">
                        <div className={`grid grid-cols-3 gap-2 p-4 bg-secondary/50 rounded-xl border border-border transition-all duration-300 ${!showPhrase ? 'blur-md select-none' : ''}`}>
                          {mnemonic?.split(' ').map((word, i) => (
                            <div key={i} className="flex gap-2 items-center">
                              <span className="text-[10px] text-muted-foreground w-4">{i + 1}.</span>
                              <span className="text-sm font-mono font-bold">{word}</span>
                            </div>
                          ))}
                          {!mnemonic && <div className="col-span-3 text-center py-4 text-sm text-muted-foreground">No mnemonic found for this wallet.</div>}
                        </div>
                        {!showPhrase && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Button variant="secondary" onClick={() => setShowPhrase(true)} className="gap-2">
                              <Eye className="h-4 w-4" /> Click to Reveal
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
 
                    {showPhrase && isAuthed && (
                      <Button variant="outline" className="w-full" onClick={() => setShowPhrase(false)}>
                        <EyeOff className="h-4 w-4 mr-2" /> Hide Phrase
                      </Button>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold">Social Recovery</span>
                <Badge variant="outline" className="text-[10px] text-yellow-500 border-yellow-500/20">Not Configured</Badge>
              </div>
              <Button variant="secondary" size="sm" className="w-full h-10 rounded-lg">Setup Guardians</Button>
            </div>
          </div>
        </Card>
      </div>

      <Card className="glass-card border-none p-8 rounded-2xl">
        <div className="space-y-2 mb-8">
          <h3 className="text-xl font-bold">Transaction Simulation Layer</h3>
          <p className="text-sm text-muted-foreground">We simulate every transaction before you sign to detect scams and phishing.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-green-500/5 border border-green-500/10 flex flex-col items-center text-center gap-3">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <div className="font-bold">Smart Contract Audit</div>
            <p className="text-[11px] text-muted-foreground">Verified & Audited by Fluid Security</p>
          </div>
          <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex flex-col items-center text-center gap-3">
            <Activity className="h-10 w-10 text-blue-500" />
            <div className="font-bold">Balance Impact</div>
            <p className="text-[11px] text-muted-foreground">Predicts exactly what leaves your wallet</p>
          </div>
          <div className="p-6 rounded-2xl bg-red-500/5 border border-red-500/10 flex flex-col items-center text-center gap-3">
            <AlertTriangle className="h-10 w-10 text-red-500" />
            <div className="font-bold">Scam Detection</div>
            <p className="text-[11px] text-muted-foreground">Blocks known phishing & honeypot contracts</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
