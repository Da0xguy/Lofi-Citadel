import React, { useState } from 'react';
import { X, Key, ShieldAlert, Eye, EyeOff, Save } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { toast } from 'sonner';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    geminiApiKey, 
    setGeminiApiKey, 
    suiPackageId, 
    setSuiPackageId, 
    suiModuleName, 
    setSuiModuleName 
  } = useAppStore();

  const [apiKey, setApiKey] = useState(geminiApiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [packageId, setPackageId] = useState(suiPackageId || '');
  const [moduleName, setModuleName] = useState(suiModuleName || 'meme');

  if (!isOpen) return null;

  const handleSave = () => {
    setGeminiApiKey(apiKey.trim() || null);
    setSuiPackageId(packageId.trim() || null);
    setSuiModuleName(moduleName.trim() || 'meme');
    toast.success('Settings saved successfully!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="yeti-card w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-xl transition-all"
        >
          <X className="w-5 h-5 text-slate-400 hover:text-white" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-yeti-gradient rounded-full flex items-center justify-center mx-auto mb-4 yeti-glow">
            <Key className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Settings</h2>
          <p className="text-slate-400 text-sm">
            Configure integrations and API credentials 🧊
          </p>
        </div>

        {/* API Key Form */}
        <div className="mb-6 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-300 mb-2 block">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AI Studio API Key (AIzaSy...)"
                className="yeti-input pr-12 font-mono text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Don't have a key? Get a free API key from the{' '}
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noreferrer"
                className="text-purple-400 hover:underline inline-flex items-center gap-0.5"
              >
                Google AI Studio
              </a>
              .
            </p>
          </div>

          <div className="border-t border-slate-700/50 my-4 pt-4">
            <h3 className="text-sm font-bold text-slate-300 mb-3">Sui Move Smart Contract</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Package ID</label>
                <input
                  type="text"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  placeholder="0x..."
                  className="yeti-input font-mono text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Module Name</label>
                <input
                  type="text"
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  placeholder="meme"
                  className="yeti-input font-mono text-xs text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Privacy Note */}
          <div className="bg-purple-950/30 border border-purple-500/20 rounded-2xl p-4 flex gap-3">
            <ShieldAlert className="w-6 h-6 text-purple-400 shrink-0 mt-0.5" />
            <div className="text-xs text-purple-300 leading-relaxed">
              <strong className="block mb-1 text-purple-200">Decentralized & Secure</strong>
              Your credentials are saved locally in your browser's secure storage. They are sent directly to the respective blockchain or AI servers and are never transmitted to any third-party.
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 py-4 btn-yeti rounded-2xl font-bold text-white text-lg"
        >
          <Save className="w-5 h-5" />
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default SettingsModal;
