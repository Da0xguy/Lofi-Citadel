import React from 'react';
import { Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/50 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yeti-gradient rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold">Sui Meme Generator</span>
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span>#SuiMemes</span>
            <span className="text-slate-600">|</span>
            <span>#CLAYHackathon</span>
          </div>

          <p className="text-sm text-slate-500">
            Powered by Sui & Built with ❤️
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;