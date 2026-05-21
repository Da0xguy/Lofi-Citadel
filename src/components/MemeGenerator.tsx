import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Upload, RefreshCw, Image, Wand2, Info } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { aiService } from '../services/aiService';
import { walrusService } from '../services/walrusService';
import { clsx } from 'clsx';
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';

export const MemeGenerator: React.FC = () => {
  const account = useCurrentAccount();
  const address = account?.address || null;
  const connected = !!account;
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const client = useSuiClient();

  const { 
    isGenerating, 
    setGenerating, 
    currentImage, 
    setCurrentImage, 
    addMeme, 
    suiPackageId, 
    suiModuleName 
  } = useAppStore();

  const [prompt, setPrompt] = useState('');
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isMinting, setIsMinting] = useState(false);
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [mintError, setMintError] = useState<string | null>(null);

  // Redraw canvas when background image, top text, or bottom text changes
  const drawCanvas = () => {
    if (!bgImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new globalThis.Image();
    img.crossOrigin = 'anonymous'; // critical for CORS images
    img.src = bgImage;
    img.onload = () => {
      // Set uniform square canvas dimensions
      canvas.width = 800;
      canvas.height = 800;
      ctx.drawImage(img, 0, 0, 800, 800);

      // Setup text rendering configurations
      ctx.font = 'bold 54px Impact, Arial Black, sans-serif';
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 8;
      ctx.textAlign = 'center';

      const drawWrappedText = (
        text: string,
        x: number,
        y: number,
        maxWidth: number,
        lineHeight: number,
        isTop: boolean
      ) => {
        const words = text.split(' ');
        let line = '';
        const lines = [];
        
        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const testWidth = ctx.measureText(testLine).width;
          if (testWidth > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
          } else {
            line = testLine;
          }
        }
        lines.push(line);

        const totalHeight = lines.length * lineHeight;
        const startY = isTop ? y : y - totalHeight;

        ctx.textBaseline = 'top';
        for (let i = 0; i < lines.length; i++) {
          const currentLine = lines[i].trim();
          ctx.strokeText(currentLine, x, startY + i * lineHeight);
          ctx.fillText(currentLine, x, startY + i * lineHeight);
        }
      };

      // Draw top text
      if (topText) {
        drawWrappedText(topText.toUpperCase(), 400, 45, 720, 65, true);
      }

      // Draw bottom text
      if (bottomText) {
        drawWrappedText(bottomText.toUpperCase(), 400, 755, 720, 65, false);
      }

      // Sync data URL with the store state
      try {
        const dataUrl = canvas.toDataURL('image/png');
        setCurrentImage(dataUrl);
      } catch (e) {
        console.warn('Canvas export skipped:', e);
      }
    };
    img.onerror = (err) => {
      console.error('Failed to load background image onto canvas:', err);
    };
  };

  useEffect(() => {
    if (bgImage) {
      drawCanvas();
    }
  }, [bgImage, topText, bottomText]);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (bgImage && bgImage.startsWith('blob:')) {
        URL.revokeObjectURL(bgImage);
      }
    };
  }, [bgImage]);

  const handleGenerate = async () => {
    if (!prompt.trim() && !uploadedImage) return;

    setGenerating(true);
    setCurrentImage(null);
    
    // Revoke previous blob URL if exists before setting to null
    if (bgImage && bgImage.startsWith('blob:')) {
      URL.revokeObjectURL(bgImage);
    }
    setBgImage(null);

    try {
      // 1. Generate text details using Gemini AI
      console.log('Generating meme content with Gemini...');
      const content = await aiService.generateMemeContent(prompt || 'crypto fun');
      console.log('Gemini output:', content);

      // 2. Resolve image source
      let imageUrl: string;
      if (uploadedImage) {
        imageUrl = uploadedImage;
      } else {
        const seed = Math.floor(Math.random() * 1000000);
        const pollUrl = `https://image.pollinations.ai/p/${encodeURIComponent(content.visualPrompt)}?width=800&height=800&nologo=true&seed=${seed}`;
        
        console.log('Fetching generated image to convert to blob...');
        const response = await fetch(pollUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch generated image');
        }
        const blob = await response.blob();
        imageUrl = URL.createObjectURL(blob);
      }

      setBgImage(imageUrl);
      setTopText(content.caption);
      setBottomText('');
      setGenerating(false);
    } catch (error) {
      console.error('Meme generation failed:', error);
      setGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMint = async (simulate: boolean = false) => {
    if (!canvasRef.current) return;

    setIsMinting(true);
    setMintError(null);

    try {
      // 1. Convert Canvas to Blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvasRef.current?.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to capture canvas content.'));
        }, 'image/png');
      });

      const dataUrl = canvasRef.current.toDataURL('image/png');

      // 2. Upload to Walrus
      console.log('Uploading meme to Walrus storage...');
      const uploadResult = await walrusService.uploadFile(blob);
      console.log('Walrus upload result:', uploadResult);

      const storageUrl = uploadResult.storageUrl || `https://aggregator.walrus-testnet.walrus.space/v1/blobs/${uploadResult.blobId}`;

      // 3. Perform Minting (On-chain / Off-chain fallback)
      if (simulate || !connected || !address) {
        console.log('Processing Simulated Mint...');
        await new Promise((resolve) => setTimeout(resolve, 1500));

        const simulatedTx = '0x_simulated_' + Math.random().toString(16).substr(2, 64);
        const newMeme = {
          id: Date.now().toString(),
          prompt: prompt || topText || 'AI Meme',
          imageUrl: dataUrl,
          blobId: uploadResult.blobId,
          owner: address || '0x_anonymous_creator',
          likes: 0,
          tips: 0,
          createdAt: new Date(),
          txHash: simulatedTx,
        };

        addMeme(newMeme);
        alert('Meme NFT Simulated Successfully! 🎉');
        
        // Reset generator state
        setBgImage(null);
        setCurrentImage(null);
        setPrompt('');
        setTopText('');
        setBottomText('');
        setUploadedImage(null);
        setShowSimulateModal(false);
      } else {
        console.log('Initiating on-chain mint transaction...');
        const tx = new Transaction();
        
        // We use moveCall target based on settings
        tx.moveCall({
          target: `${suiPackageId}::${suiModuleName}::mint` as any,
          arguments: [
            tx.pure.string(prompt || topText || 'AI Meme'),
            tx.pure.string('Sui Meme Generator stored decentralized on Walrus'),
            tx.pure.string(storageUrl),
          ],
        });

        const result = await signAndExecute({ transaction: tx });
        console.log('On-chain mint submitted:', result.digest);

        await client.waitForTransaction({ digest: result.digest });
        console.log('Transaction confirmed!');

        const newMeme = {
          id: Date.now().toString(),
          prompt: prompt || topText || 'AI Meme',
          imageUrl: dataUrl,
          blobId: uploadResult.blobId,
          owner: address,
          likes: 0,
          tips: 0,
          createdAt: new Date(),
          txHash: result.digest,
        };

        addMeme(newMeme);
        alert('Meme NFT Minted On-Chain! 🎉');

        // Reset generator state
        setBgImage(null);
        setCurrentImage(null);
        setPrompt('');
        setTopText('');
        setBottomText('');
        setUploadedImage(null);
        setShowSimulateModal(false);
      }
    } catch (error: any) {
      console.error('Minting process error:', error);
      setMintError(error?.message || 'Transaction was rejected or failed.');
      setShowSimulateModal(true);
    } finally {
      setIsMinting(false);
    }
  };

  const suggestions = [
    'When your portfolio 10x',
    'Diamond hands activated',
    'To the moon! 🚀',
    'SUI season incoming',
    'HODL the line',
  ];

  return (
    <div className="yeti-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-yeti-gradient rounded-2xl flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-yeti-gradient">AI Meme Generator</h2>
          <p className="text-slate-400 text-sm">Create viral memes with AI ✨</p>
        </div>
      </div>

      {/* Prompt Input */}
      <div className="mb-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your meme idea... e.g., 'When Bitcoin hits $100K and you held'"
          className="yeti-input h-24 resize-none"
        />
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => setPrompt(suggestion)}
            className="yeti-badge hover:bg-purple-500/30 transition-all"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Upload Image for Remix */}
      <div className="mb-4">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 border border-purple-500/30 rounded-xl text-sm text-slate-300 hover:bg-slate-600/50 transition-all"
        >
          <Upload className="w-4 h-4" />
          {uploadedImage ? 'Image uploaded - remix it!' : 'Upload image for remix'}
        </button>
        {uploadedImage && (
          <div className="mt-2 relative">
            <img src={uploadedImage} alt="Upload preview" className="w-20 h-20 object-cover rounded-xl" />
            <button
              onClick={() => setUploadedImage(null)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={(!prompt.trim() && !uploadedImage) || isGenerating}
        className={clsx(
          'w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-lg transition-all',
          isGenerating
            ? 'bg-slate-700 cursor-not-allowed text-slate-400'
            : 'btn-yeti text-white'
        )}
      >
        {isGenerating ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Creating Magic...
          </>
        ) : (
          <>
            <Wand2 className="w-5 h-5" />
            Generate Meme
          </>
        )}
      </button>

      {/* Generated Canvas Preview and custom text editor */}
      {bgImage && (
        <div className="mt-6 p-4 bg-slate-900/50 border border-purple-500/30 rounded-2xl">
          <div className="flex justify-center mb-4 relative">
            <canvas
              ref={canvasRef}
              className="w-full max-w-lg aspect-square rounded-xl shadow-2xl border border-slate-700/50 bg-slate-950"
            />
          </div>

          {/* Interactive Text Customizer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Top Text</label>
              <input
                type="text"
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                className="yeti-input py-2 px-3 text-sm"
                placeholder="Top meme caption"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Bottom Text</label>
              <input
                type="text"
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
                className="yeti-input py-2 px-3 text-sm"
                placeholder="Bottom meme caption"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                if (!connected) {
                  setMintError('Wallet not connected. Connect your wallet to perform real on-chain minting, or proceed with simulated minting.');
                  setShowSimulateModal(true);
                } else {
                  handleMint(false);
                }
              }}
              disabled={isMinting}
              className={clsx(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all text-white',
                isMinting
                  ? 'bg-slate-700 cursor-not-allowed'
                  : 'bg-green-500 hover:bg-green-600'
              )}
            >
              {isMinting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Image className="w-5 h-5" />
                  {connected ? 'Mint NFT on Sui' : 'Mint NFT (Connect/Simulate)'}
                </>
              )}
            </button>
            <button
              onClick={handleGenerate}
              className="px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl transition-all"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-start gap-2 mt-3 text-slate-400 text-xs bg-slate-800/40 p-3 rounded-xl border border-slate-700/30">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <p>
              Your meme will be permanently stored on <strong>Walrus decentralized storage</strong>. Minting it creates a custom NFT representing ownership.
            </p>
          </div>
        </div>
      )}

      {/* Simulation Fallback Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="yeti-card w-full max-w-md p-6 relative border border-purple-500/40">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 font-bold text-lg">
                ⚠️
              </div>
              <h3 className="text-xl font-bold text-white">Minting Context</h3>
            </div>
            
            <p className="text-slate-300 text-sm mb-4">
              {!connected 
                ? 'Your Sui wallet is not connected. Connect your wallet to perform real on-chain minting on Sui, or simulate the mint off-chain to display it in the gallery.'
                : 'Real on-chain minting failed. This might happen if the custom package address configured in settings is incorrect or not deployed on this network.'
              }
            </p>

            {mintError && (
              <div className="p-3 bg-red-950/40 border border-red-500/20 rounded-xl mb-5 text-xs font-mono text-red-300 max-h-24 overflow-y-auto">
                {mintError}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleMint(true)}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition-all text-white"
              >
                Simulate Mint (Off-Chain)
              </button>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold transition-all text-slate-300"
              >
                Cancel / Edit Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemeGenerator;