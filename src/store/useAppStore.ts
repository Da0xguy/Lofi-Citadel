import { create } from 'zustand';
import { SuiClient, SuiClientOptions, getFullnetFaucet, mainnetConnection, testnetConnection } from '@mysten/sui/client';

export interface Meme {
  id: string;
  prompt: string;
  imageUrl: string;
  blobId?: string;
  owner: string;
  likes: number;
  tips: number;
  createdAt: Date;
  txHash?: string;
}

interface AppState {
  // Gemini API Key
  geminiApiKey: string | null;
  setGeminiApiKey: (key: string | null) => void;

  // Sui Package Settings
  suiPackageId: string | null;
  setSuiPackageId: (id: string | null) => void;
  suiModuleName: string;
  setSuiModuleName: (name: string) => void;

  // Memes
  memes: Meme[];
  addMeme: (meme: Meme) => void;
  likeMeme: (id: string) => void;
  setMemes: (memes: Meme[]) => void;

  // Current Generation
  isGenerating: boolean;
  setGenerating: (status: boolean) => void;
  currentImage: string | null;
  setCurrentImage: (url: string | null) => void;

  // Network
  network: 'mainnet' | 'testnet';
  setNetwork: (network: 'mainnet' | 'testnet') => void;

  // Modal states
  showWalletModal: boolean;
  setShowWalletModal: (show: boolean) => void;
  showTipModal: boolean;
  setShowTipModal: (show: boolean) => void;
  tipMemeId: string | null;
  setTipMemeId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  geminiApiKey: localStorage.getItem('gemini_api_key'),
  setGeminiApiKey: (key) => {
    if (key) {
      localStorage.setItem('gemini_api_key', key);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
    set({ geminiApiKey: key });
  },

  suiPackageId: localStorage.getItem('sui_package_id') || '0x4d6fb2cfc7a726715f3e9cdeea9f1315998a44b1c0a0c0a0c0a0c0a0c0a0c0a0', // Default example package address
  setSuiPackageId: (id) => {
    if (id) {
      localStorage.setItem('sui_package_id', id);
    } else {
      localStorage.removeItem('sui_package_id');
    }
    set({ suiPackageId: id });
  },
  suiModuleName: localStorage.getItem('sui_module_name') || 'meme',
  setSuiModuleName: (name) => {
    localStorage.setItem('sui_module_name', name);
    set({ suiModuleName: name });
  },

  memes: [
    {
      id: '1',
      prompt: 'When your portfolio 10x and you still holding',
      imageUrl: 'https://picsum.photos/seed/meme1/400/400',
      owner: '0x1234...abcd',
      likes: 42,
      tips: 5,
      createdAt: new Date(),
    },
    {
      id: '2',
      prompt: 'Diamond hands activated',
      imageUrl: 'https://picsum.photos/seed/meme2/400/400',
      owner: '0x5678...efgh',
      likes: 89,
      tips: 12,
      createdAt: new Date(),
    },
    {
      id: '3',
      prompt: 'To the moon! 🚀',
      imageUrl: 'https://picsum.photos/seed/meme3/400/400',
      owner: '0x9abc...ijkl',
      likes: 156,
      tips: 23,
      createdAt: new Date(),
    },
    {
      id: '4',
      prompt: 'SUI season incoming',
      imageUrl: 'https://picsum.photos/seed/meme4/400/400',
      owner: '0xmnoP...qrst',
      likes: 234,
      tips: 45,
      createdAt: new Date(),
    },
  ],
  addMeme: (meme) => set((state) => ({ memes: [meme, ...state.memes] })),
  likeMeme: (id) => set((state) => ({
    memes: state.memes.map(m => m.id === id ? { ...m, likes: m.likes + 1 } : m)
  })),
  setMemes: (memes) => set({ memes }),

  isGenerating: false,
  setGenerating: (status) => set({ isGenerating: status }),
  currentImage: null,
  setCurrentImage: (url) => set({ currentImage: url }),

  network: 'testnet',
  setNetwork: (network) => set({ network }),

  showWalletModal: false,
  setShowWalletModal: (show) => set({ showWalletModal: show }),
  showTipModal: false,
  setShowTipModal: (show) => set({ showTipModal: show }),
  tipMemeId: null,
  setTipMemeId: (id) => set({ tipMemeId: id }),
}));