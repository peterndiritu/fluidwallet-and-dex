import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from './WalletProvider';
import { Grid3X3, List, ExternalLink, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const NFTs: React.FC = () => {
  const { nfts, mintTestNFT } = useWallet();

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[12px] text-muted-foreground uppercase tracking-[1px]">Digital Assets</span>
          <h2 className="text-4xl font-bold tracking-tighter">NFT Gallery</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl gap-2" onClick={mintTestNFT}>
            Mint Test NFT
          </Button>
          <Button variant="secondary" size="icon" className="h-10 w-10 rounded-xl"><Grid3X3 className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl"><List className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className={nfts.length === 0 ? "flex flex-col items-center justify-center p-20 glass-card rounded-3xl space-y-4" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"}>
        {nfts.length === 0 ? (
          <>
            <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center">
              <Grid3X3 className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xl font-bold">No Collectibles Found</p>
              <p className="text-sm text-muted-foreground">Your digital assets will appear here once you receive them.</p>
            </div>
            <Button variant="outline" className="rounded-xl">Buy NFTs</Button>
          </>
        ) : (
          nfts.map((nft) => (
            <Card key={nft.id} className="glass-card border-none overflow-hidden group rounded-2xl">
              <div className="relative aspect-square overflow-hidden">
                <img 
                  src={nft.image} 
                  alt={nft.name} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="sm" className="gap-2 font-bold rounded-lg">
                    <Send className="h-4 w-4" /> Send
                  </Button>
                  <Button size="sm" variant="secondary" className="rounded-lg">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-1">
                  <div className="font-bold truncate text-sm">{nft.name}</div>
                  <Badge variant="outline" className="text-[9px] border-border">{nft.chain}</Badge>
                </div>
                <div className="text-[11px] text-muted-foreground mb-4">{nft.collection}</div>
                <div className="flex justify-between items-center pt-4 border-t border-border">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Floor Price</span>
                  <span className="font-bold text-primary text-sm">{nft.floorPrice} ETH</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
