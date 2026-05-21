import { useState } from 'react';
import './index.css';
import { Toaster } from 'sonner';
import SuiWalletConnect from './components/SuiWalletConnect';
import MemeGenerator from './components/MemeGenerator';
import MemeGallery from './components/MemeGallery';
import FeatureShowcase from './components/FeatureShowcase';
import TipModal from './components/TipModal';
import Footer from './components/Footer';
import { useAppStore } from './store/useAppStore';
import { Sparkles, Home, Settings } from 'lucide-react';
import SettingsModal from './components/SettingsModal';

function App() {
  const { showTipModal } = useAppStore();
  const [currentView, setCurrentView] = useState<'home' | 'generator' | 'gallery'>('home');
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Toaster position="top-right" theme="dark" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <button
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-3 group"
            >
              <div className="w-12 h-12 bg-yeti-gradient rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform animate-float">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-yeti-gradient">Sui Meme Generator</h1>
                <p className="text-xs text-slate-400">Yeti Edition 🧊</p>
              </div>
            </button>

            {/* Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setCurrentView('home')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  currentView === 'home'
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => setCurrentView('generator')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  currentView === 'generator'
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Create
              </button>
              <button
                onClick={() => setCurrentView('gallery')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  currentView === 'gallery'
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Gallery
              </button>
            </div>

            {/* Wallet & Settings */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 bg-slate-800/80 border border-slate-700/50 hover:bg-slate-700/80 rounded-2xl transition-all"
                title="Settings"
              >
                <Settings className="w-5 h-5 text-slate-300 hover:text-white" />
              </button>
              <SuiWalletConnect />
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-slate-800/50 px-4 py-2">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentView('home')}
              className={`flex-1 py-2 rounded-xl font-medium transition-all ${
                currentView === 'home'
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'text-slate-400'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentView('generator')}
              className={`flex-1 py-2 rounded-xl font-medium transition-all ${
                currentView === 'generator'
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'text-slate-400'
              }`}
            >
              Create
            </button>
            <button
              onClick={() => setCurrentView('gallery')}
              className={`flex-1 py-2 rounded-xl font-medium transition-all ${
                currentView === 'gallery'
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'text-slate-400'
              }`}
            >
              Gallery
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Home View */}
        {currentView === 'home' && (
          <div className="space-y-8">
            {/* Hero Section */}
            <section className="text-center py-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full text-sm text-purple-400 mb-6">
                <span>🎭</span>
                AI-Powered Meme Creation on Sui
              </div>

              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="text-white">Create Epic</span>
                <br />
                <span className="text-yeti-gradient">Meme Magic</span>
              </h1>

              <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
                Generate viral memes with AI, mint as NFTs on Sui blockchain,
                tip creators, and share to the world! 🚀
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => setCurrentView('generator')}
                  className="btn-yeti flex items-center gap-2 px-8 py-4 text-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  Start Creating
                </button>
                <button
                  onClick={() => setCurrentView('gallery')}
                  className="px-8 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl font-bold text-slate-300 hover:bg-slate-700/50 hover:text-white transition-all"
                >
                  View Gallery
                </button>
              </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-t border-b border-slate-800/50">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-yeti-gradient mb-2">10K+</div>
                <div className="text-slate-400">Memes Created</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-yeti-gradient mb-2">5K+</div>
                <div className="text-slate-400">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-yeti-gradient mb-2">100%</div>
                <div className="text-slate-400">On-Chain</div>
              </div>
            </section>

            {/* Features */}
            <section className="py-8">
              <h2 className="text-3xl font-bold text-center mb-8">
                <span className="text-yeti-gradient">How It Works</span>
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="yeti-card p-6 text-center">
                  <div className="w-16 h-16 bg-yeti-gradient rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">✨</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">1. Create</h3>
                  <p className="text-slate-400">Describe your meme idea and let AI generate magic ✨</p>
                </div>
                <div className="yeti-card p-6 text-center">
                  <div className="w-16 h-16 bg-yeti-gradient rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🧊</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">2. Mint</h3>
                  <p className="text-slate-400">Store on Walrus and mint as NFT on Sui blockchain 🧊</p>
                </div>
                <div className="yeti-card p-6 text-center">
                  <div className="w-16 h-16 bg-yeti-gradient rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🚀</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">3. Share</h3>
                  <p className="text-slate-400">Tip creators and share to social media 🚀</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Generator View */}
        {currentView === 'generator' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <MemeGenerator />
            </div>
            <div className="space-y-6">
              <FeatureShowcase />
              <div className="yeti-card p-6">
                <h3 className="text-lg font-bold mb-4">Quick Tips</h3>
                <ul className="space-y-3 text-sm text-slate-400">
                  <li>💡 Be specific with your meme descriptions</li>
                  <li>🖼️ Upload images for AI remix feature</li>
                  <li>💰 Connect wallet to mint and tip</li>
                  <li>📱 Works on mobile too!</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Gallery View */}
        {currentView === 'gallery' && (
          <MemeGallery />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Tip Modal */}
      {showTipModal && <TipModal />}

      {/* Settings Modal */}
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

export default App;