import React, { useState } from 'react';
import { Heart, Coins, Share2, ExternalLink, TrendingUp, Clock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { clsx } from 'clsx';

export const MemeGallery: React.FC = () => {
  const { memes, likeMeme, setShowTipModal, setTipMemeId } = useAppStore();
  const account = useCurrentAccount();
  const address = account?.address || null;
  const connected = !!account;
  const [filter, setFilter] = useState<'trending' | 'recent'>('trending');

  const sortedMemes = [...memes].sort((a, b) => {
    if (filter === 'trending') {
      return b.likes - a.likes;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleShare = (meme: typeof memes[0]) => {
    const tweetText = encodeURIComponent(
      `Check out this meme: "${meme.prompt}" #SuiMemes #CLAYHackathon`
    );
    const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
    window.open(tweetUrl, '_blank');
  };

  const handleTip = (memeId: string) => {
    if (!connected) {
      alert('Please connect your wallet to tip the creator!');
      return;
    }
    setTipMemeId(memeId);
    setShowTipModal(true);
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 8)}...${addr.slice(-6)}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-yeti-gradient">Community Gallery</h2>
          <p className="text-slate-400">Discover and share viral memes 🎭</p>
        </div>

        {/* Filter */}
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
          <button
            onClick={() => setFilter('trending')}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
              filter === 'trending'
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Trending
          </button>
          <button
            onClick={() => setFilter('recent')}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
              filter === 'recent'
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <Clock className="w-4 h-4" />
            Recent
          </button>
        </div>
      </div>

      {/* Meme Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedMemes.map((meme) => (
          <div
            key={meme.id}
            className="yeti-card overflow-hidden hover:border-purple-500/40 transition-all group"
          >
            {/* Image */}
            <div className="relative aspect-square bg-slate-900/50">
              <img
                src={meme.imageUrl}
                alt={meme.prompt}
                className="w-full h-full object-cover"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end justify-center pb-4">
                <button
                  onClick={() => handleShare(meme)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-xl text-sm font-bold flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-white font-medium mb-3">{meme.prompt}</p>

              {/* Owner */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center text-xs">
                  🎭
                </div>
                <span className="text-slate-400 text-sm font-mono">
                  {formatAddress(meme.owner)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <button
                  onClick={() => likeMeme(meme.id)}
                  className="flex items-center gap-2 px-3 py-2 bg-pink-500/20 hover:bg-pink-500/30 rounded-xl text-pink-400 transition-all"
                >
                  <Heart className="w-4 h-4" />
                  {meme.likes}
                </button>

                <button
                  onClick={() => handleTip(meme.id)}
                  className="flex items-center gap-2 px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 rounded-xl text-amber-400 transition-all"
                >
                  <Coins className="w-4 h-4" />
                  Tip ({meme.tips})
                </button>

                <button
                  onClick={() => handleShare(meme)}
                  className="p-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-xl transition-all text-slate-400 hover:text-white"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemeGallery;