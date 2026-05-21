import React from 'react';
import { Sparkles, Zap, Shield, TrendingUp } from 'lucide-react';

const features = [
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: 'AI-Powered',
    description: 'Generate viral memes with AI',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Lightning Fast',
    description: 'Create memes in seconds',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'On-Chain',
    description: 'Permanent NFT ownership',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Viral Ready',
    description: 'Share to social instantly',
    gradient: 'from-cyan-500 to-blue-500',
  },
];

export const FeatureShowcase: React.FC = () => {
  return (
    <div className="yeti-card p-6">
      <h3 className="text-xl font-bold mb-4">Why Sui Meme Generator? 🚀</h3>
      <div className="grid grid-cols-2 gap-4">
        {features.map((feature, index) => (
          <div
            key={index}
            className="p-4 bg-slate-900/50 rounded-2xl hover:bg-slate-800/50 transition-all"
          >
            <div
              className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white mb-3`}
            >
              {feature.icon}
            </div>
            <h4 className="font-semibold mb-1">{feature.title}</h4>
            <p className="text-slate-400 text-sm">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureShowcase;