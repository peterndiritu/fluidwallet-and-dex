/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WalletProvider, useWallet } from './components/WalletProvider';
import { Dashboard } from './components/Dashboard';
import { Swap } from './components/Swap';
import { Lending } from './components/Lending';
import { NFTs } from './components/NFTs';
import { Security } from './components/Security';
import { Cards } from './components/Cards';
import { Liquidity } from './components/Liquidity';
import { Logo } from './components/Logo';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Coins, 
  Image as ImageIcon, 
  ShieldCheck, 
  Menu, 
  Bell, 
  Search,
  ChevronDown,
  LogOut,
  Settings,
  Copy,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Wallet,
  CreditCard,
  Droplets
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Toaster, toast } from 'sonner';
import { signInWithGoogle, db } from './lib/firebase';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

import { generateNewWallet, importWalletFromPrivateKey, importWalletFromMnemonic } from './services/blockchain';
import { ethers } from 'ethers';

const SidebarItem: React.FC<{ 
  icon: React.ElementType; 
  label: string; 
  active: boolean; 
  onClick: () => void 
}> = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-primary/10 text-primary font-semibold' 
        : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
    }`}
  >
    <Icon className={`h-4 w-4 transition-colors ${active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
    <span className="text-sm">{label}</span>
  </button>
);

const WalletApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [password, setPassword] = useState('');
  const [setupMode, setSetupMode] = useState<'none' | 'create' | 'import' | 'social'>('none');
  const [importKey, setImportKey] = useState('');
  const [newWalletData, setNewWalletData] = useState<any>(null);
  const [tempEncryptedWallet, setTempEncryptedWallet] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [verifyStep, setVerifyStep] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [shuffledWords, setShuffledWords] = useState<string[]>([]);
  const [quickSwapAmount, setQuickSwapAmount] = useState('1.0');

  useEffect(() => {
    const handleTabChange = (e: any) => {
      if (e.detail) setActiveTab(e.detail);
    };
    window.addEventListener('changeTab', handleTabChange);
    return () => window.removeEventListener('changeTab', handleTabChange);
  }, []);

  const { 
    address, 
    totalValue, 
    isLocked, 
    isInitialized, 
    unlock, 
    initialize, 
    lock: lockWallet, 
    connectExternalWallet, 
    resetWallet,
    assets,
    swapAssets,
    userProfile
  } = useWallet();

  const handleQuickSwap = async () => {
    await swapAssets('ETH', 'USDC', quickSwapAmount);
  };

  const ethAsset = assets.find(a => a.symbol === 'ETH') || { balance: 0, price: 2450 };
  const usdcAsset = assets.find(a => a.symbol === 'USDC') || { balance: 0, price: 1 };

  const handleCreateWallet = async () => {
    if (!password) return;
    try {
      toast.loading('Generating secure wallet...');
      const wallet = generateNewWallet();
      const encrypted = await new ethers.Wallet(wallet.privateKey!).encrypt(password);
      setTempEncryptedWallet(encrypted);
      setNewWalletData(wallet);
      setShuffledWords([...wallet.mnemonic!.split(' ')].sort(() => Math.random() - 0.5));
      setSelectedIndices([]);
      setVerifyStep(false);
      setSetupMode('create');
      toast.dismiss();
      toast.success('Wallet generated successfully');
    } catch (e) {
      toast.dismiss();
      toast.error('Failed to generate wallet');
    }
  };

  const handleVerifyWord = (index: number) => {
    const nextIndices = [...selectedIndices, index];
    setSelectedIndices(nextIndices);
    
    const originalMnemonic = newWalletData.mnemonic.split(' ');
    if (nextIndices.length === originalMnemonic.length) {
      const reconstructedMnemonic = nextIndices.map(idx => shuffledWords[idx]).join(' ');
      if (reconstructedMnemonic === newWalletData.mnemonic) {
        toast.success('Verification successful!');
        if (tempEncryptedWallet) {
          initialize(tempEncryptedWallet);
        }
      } else {
        toast.error('Incorrect order. Please try again.');
        setSelectedIndices([]);
      }
    }
  };

  const handleConnectWallet = async () => {
    const success = await connectExternalWallet();
    if (success) {
      setSetupMode('none');
    }
  };

  const handleImportWallet = async () => {
    if (!password || !importKey) return;
    try {
      let wallet;
      if (importKey.includes(' ')) {
        wallet = importWalletFromMnemonic(importKey);
      } else {
        wallet = importWalletFromPrivateKey(importKey);
      }
      const encrypted = await new ethers.Wallet(wallet.privateKey!).encrypt(password);
      initialize(encrypted);
      setSetupMode('none');
    } catch (e) {
      toast.error('Invalid key or mnemonic');
    }
  };

  const handleSocialLogin = async (provider: string) => {
    if (provider === 'google') {
      try {
        toast.loading('Signing in with Google...');
        const user = await signInWithGoogle();
        
        // Save user profile to Firestore
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: user.displayName || 'Anonymous',
          photoURL: user.photoURL || '',
          createdAt: serverTimestamp()
        }, { merge: true });

        toast.dismiss();
        toast.success(`Welcome, ${user.displayName}!`);
        setSetupMode('none');
      } catch (error) {
        toast.dismiss();
        toast.error('Social login failed');
      }
    } else {
      toast.info(`${provider} login coming soon`);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md glass-card p-10 rounded-3xl space-y-8 text-center relative overflow-hidden"
        >
          <div className="space-y-4">
            <Logo className="w-20 h-20 mx-auto text-primary" />
            <div className="space-y-1">
              <h1 className="text-4xl font-extrabold tracking-tighter text-gradient">Fluid</h1>
              <p className="text-sm text-muted-foreground">Secure. Decentralized. Yours.</p>
            </div>
          </div>

          {setupMode === 'none' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <Button className="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20" onClick={() => setSetupMode('create')}>
                  Create New Wallet
                </Button>
                <Button variant="outline" className="w-full h-14 text-lg font-bold rounded-2xl border-border hover:bg-secondary/50" onClick={() => setSetupMode('import')}>
                  Import with Seed Phrase
                </Button>
              </div>
              
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border"></span></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="secondary" className="h-12 rounded-xl font-bold gap-2" onClick={() => handleSocialLogin('google')}>
                  <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </Button>
                <Button variant="secondary" className="h-12 rounded-xl font-bold gap-2" onClick={handleConnectWallet}>
                  <Wallet className="w-4 h-4" />
                  Connect
                </Button>
              </div>
            </div>
          )}

          {setupMode === 'create' && !newWalletData && (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-bold">Secure your wallet</p>
                <p className="text-xs text-muted-foreground">This password will be used to encrypt your wallet on this device.</p>
              </div>
              <input 
                type="password" 
                placeholder="Secure Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 bg-secondary/50 border border-border rounded-2xl px-4 focus:outline-none focus:ring-2 focus:ring-primary text-center text-lg"
              />
              <Button className="w-full h-14 font-bold rounded-2xl" onClick={handleCreateWallet}>Generate Secure Keys</Button>
              <Button variant="ghost" className="rounded-xl" onClick={() => setSetupMode('none')}>Back</Button>
            </div>
          )}

          {setupMode === 'create' && newWalletData && !verifyStep && (
            <div className="space-y-6 text-left">
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold">Your Recovery Phrase</h3>
                <p className="text-xs text-muted-foreground">Write down these 12 words in order and keep them safe. This is the ONLY way to recover your wallet.</p>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                {newWalletData.mnemonic.split(' ').map((word: string, i: number) => (
                  <div key={i} className="bg-secondary/30 border border-border p-2 rounded-lg flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-4">{i + 1}</span>
                    <span className="text-sm font-mono font-bold">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 h-12 rounded-xl gap-2 border-border" onClick={() => copyToClipboard(newWalletData.mnemonic)}>
                  <Copy className="h-4 w-4" /> {copied ? 'Copied' : 'Copy Phrase'}
                </Button>
              </div>

              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-3">
                <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                <p className="text-[10px] text-red-500 leading-relaxed font-medium">
                  If you lose this phrase, Fluid cannot help you recover it. Your funds will be lost forever.
                </p>
              </div>
              
              <Button className="w-full h-14 font-bold rounded-2xl shadow-lg shadow-primary/20" onClick={() => setVerifyStep(true)}>
                I've Written It Down
              </Button>
            </div>
          )}

          {setupMode === 'create' && newWalletData && verifyStep && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Verify Phrase</h3>
                <p className="text-xs text-muted-foreground">Select the words in the correct order to verify your backup.</p>
              </div>

              <div className="min-h-[100px] p-4 bg-secondary/30 border border-border rounded-2xl flex flex-wrap gap-2">
                {selectedIndices.map((idx, i) => (
                  <Badge key={i} variant="secondary" className="h-8 px-3 font-mono text-sm">
                    {shuffledWords[idx]}
                  </Badge>
                ))}
                {selectedIndices.length === 0 && <span className="text-muted-foreground text-sm italic">Selected words will appear here...</span>}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {shuffledWords.map((word, i) => (
                  <Button 
                    key={i} 
                    variant="outline" 
                    size="sm" 
                    className="h-10 font-mono text-xs rounded-lg border-border"
                    disabled={selectedIndices.includes(i)}
                    onClick={() => handleVerifyWord(i)}
                  >
                    {word}
                  </Button>
                ))}
              </div>

              <Button variant="ghost" className="w-full" onClick={() => { setVerifyStep(false); setSelectedIndices([]); }}>
                Back to Phrase
              </Button>
            </div>
          )}

          {setupMode === 'import' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Import Wallet</h3>
                <p className="text-xs text-muted-foreground">Enter your 12-word recovery phrase or private key.</p>
              </div>
              <textarea 
                placeholder="Enter phrase or key..." 
                value={importKey}
                onChange={(e) => setImportKey(e.target.value)}
                className="w-full h-32 bg-secondary/50 border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono leading-relaxed"
              />
              <input 
                type="password" 
                placeholder="Set New Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 bg-secondary/50 border border-border rounded-2xl px-4 focus:outline-none focus:ring-2 focus:ring-primary text-center text-lg"
              />
              <Button className="w-full h-14 font-bold rounded-2xl" onClick={handleImportWallet}>Import Wallet</Button>
              <Button variant="ghost" className="rounded-xl" onClick={() => setSetupMode('none')}>Back</Button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md glass-card p-10 rounded-3xl space-y-8 text-center"
        >
          <Logo className="w-20 h-20 mx-auto text-primary" />
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gradient">Fluid</h1>
            <p className="text-sm text-muted-foreground">Enter password to unlock</p>
          </div>
          <div className="space-y-4">
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 bg-secondary/50 border border-border rounded-2xl px-4 focus:outline-none focus:ring-2 focus:ring-primary text-center text-lg"
            />
            <Button 
              className="w-full h-14 text-lg font-bold rounded-2xl"
              onClick={() => unlock(password)}
            >
              Unlock Wallet
            </Button>
          </div>
          <p className="text-xs text-muted-foreground pt-4">
            Forgot password? <span className="text-primary cursor-pointer hover:underline" onClick={resetWallet}>Reset wallet</span>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - 220px width as per Sleek Design */}
      <aside className="w-[220px] border-r border-border hidden lg:flex flex-col p-6 gap-8 bg-secondary/30 backdrop-blur-xl">
        <div className="flex items-center gap-2 px-2">
          <Logo className="w-6 h-6 text-primary" />
          <span className="text-2xl font-extrabold tracking-tighter text-primary">fluid</span>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={ArrowLeftRight} 
            label="Trade / Swap" 
            active={activeTab === 'swap'} 
            onClick={() => setActiveTab('swap')} 
          />
          <SidebarItem 
            icon={Coins} 
            label="Yield Pools" 
            active={activeTab === 'lending'} 
            onClick={() => setActiveTab('lending')} 
          />
          <SidebarItem 
            icon={ImageIcon} 
            label="NFT Gallery" 
            active={activeTab === 'nfts'} 
            onClick={() => setActiveTab('nfts')} 
          />
          <SidebarItem 
            icon={CreditCard} 
            label="Virtual Cards" 
            active={activeTab === 'cards'} 
            onClick={() => setActiveTab('cards')} 
          />
          <SidebarItem 
            icon={Droplets} 
            label="Liquidity" 
            active={activeTab === 'liquidity'} 
            onClick={() => setActiveTab('liquidity')} 
          />
          <SidebarItem 
            icon={ShieldCheck} 
            label="Security" 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="text-[11px] text-muted-foreground uppercase tracking-widest mb-4">Decentralized & Non-Custodial</div>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive px-2" onClick={resetWallet}>
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Logout</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-border flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-2 bg-secondary/50 border border-border px-4 py-2 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs font-medium">Ethereum Mainnet</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
            </Button>

            <div className="bg-secondary/50 border border-border px-4 py-2 rounded-full text-xs font-mono text-muted-foreground">
              {address.slice(0, 6)}...{address.slice(-4)}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full overflow-hidden border border-border" />}>
                <div className="w-full h-full bg-secondary flex items-center justify-center">
                  <span className="text-[10px] font-bold">{userProfile.email ? userProfile.email[0].toUpperCase() : 'U'}</span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 glass-card border-border p-2">
                <div className="p-3 mb-2 bg-secondary/30 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-bold">{userProfile.email ? userProfile.email[0].toUpperCase() : 'U'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{userProfile.email || 'Anonymous User'}</p>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline" className={`text-[9px] h-4 px-1 ${userProfile.isEmailVerified ? 'text-green-500 border-green-500/20' : 'text-yellow-500 border-yellow-500/20'}`}>
                          {userProfile.isEmailVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">ID: {address.slice(0, 8)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-background/50 rounded-lg text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Level</p>
                      <p className="text-xs font-bold">VIP 0</p>
                    </div>
                    <div className="p-2 bg-background/50 rounded-lg text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Fee Tier</p>
                      <p className="text-xs font-bold">0.1%</p>
                    </div>
                  </div>
                </div>
                
                <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1">Account</DropdownMenuLabel>
                <DropdownMenuItem className="rounded-lg gap-3" onClick={() => setActiveTab('security')}>
                  <Settings className="h-4 w-4" /> 
                  <div className="flex-1">
                    <p className="text-sm">Security & Verification</p>
                    <p className="text-[10px] text-muted-foreground">Manage your account protection</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-lg gap-3">
                  <Copy className="h-4 w-4" /> 
                  <div className="flex-1">
                    <p className="text-sm">Referral Program</p>
                    <p className="text-[10px] text-muted-foreground">Earn up to 40% commission</p>
                  </div>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator className="my-2 bg-border/50" />
                
                <DropdownMenuItem className="text-destructive rounded-lg gap-3" onClick={resetWallet}>
                  <LogOut className="h-4 w-4" /> 
                  <span className="text-sm">Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content Area with optional Right Panel */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && <Dashboard />}
                {activeTab === 'swap' && <Swap />}
                {activeTab === 'lending' && <Lending />}
                {activeTab === 'liquidity' && <Liquidity />}
                {activeTab === 'nfts' && <NFTs />}
                {activeTab === 'cards' && <Cards />}
                {activeTab === 'security' && <Security />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Utility Panel - 300px as per Sleek Design */}
          {activeTab === 'dashboard' && (
            <aside className="w-[300px] border-l border-border hidden xl:flex flex-col p-6 gap-6 bg-secondary/30 backdrop-blur-xl overflow-y-auto">
              <div className="bg-green-500/5 border border-green-500/20 p-4 rounded-xl space-y-1">
                <div className="text-green-500 font-bold text-sm flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Scan Secured
                </div>
                <p className="text-[11px] text-muted-foreground">All smart contracts verified. Simulation enabled for next transaction.</p>
              </div>

              <div className="glass-card p-5 rounded-2xl space-y-4">
                <div className="text-sm font-bold">Quick Swap</div>
                <div className="space-y-3">
                  <div className="bg-background/50 border border-border p-3 rounded-xl space-y-1">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>You Pay</span>
                      <span>Balance: {ethAsset.balance.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <input 
                        type="number" 
                        value={quickSwapAmount}
                        onChange={(e) => setQuickSwapAmount(e.target.value)}
                        className="text-lg font-bold bg-transparent border-none focus:outline-none w-full"
                      />
                      <span className="text-sm font-bold">ETH</span>
                    </div>
                  </div>
                  <div className="bg-background/50 border border-border p-3 rounded-xl space-y-1">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>You Receive</span>
                      <span>Est. {(parseFloat(quickSwapAmount || '0') * (ethAsset.price / usdcAsset.price) * 0.995).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-muted-foreground">
                        {(parseFloat(quickSwapAmount || '0') * (ethAsset.price / usdcAsset.price) * 0.995).toLocaleString()}
                      </span>
                      <span className="text-sm font-bold">USDC</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Slippage 0.5%</span>
                  <span className="text-green-500">Best Route Found</span>
                </div>
                <Button 
                  className="w-full bg-primary text-primary-foreground font-bold py-6 rounded-xl"
                  onClick={handleQuickSwap}
                  disabled={!quickSwapAmount || parseFloat(quickSwapAmount) <= 0}
                >
                  Confirm Swap
                </Button>
              </div>

              <div className="space-y-4">
                <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Recent Performance</div>
                <div className="h-32 flex items-end gap-1 px-2">
                  {[40, 60, 55, 70, 90, 85, 75, 65].map((h, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-t-sm transition-all duration-500 ${h > 80 ? 'bg-primary' : 'bg-primary/20'}`} 
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
};

export default function App() {
  return (
    <WalletProvider>
      <WalletApp />
    </WalletProvider>
  );
}
