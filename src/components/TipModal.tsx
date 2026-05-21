import React, { useState } from 'react';
import { X, Coins, Loader2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useSignAndExecuteTransaction, useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';

export const TipModal: React.FC = () => {
  const { showTipModal, setShowTipModal, tipMemeId, memes } = useAppStore();
  const account = useCurrentAccount();
  const address = account?.address || null;

  const [amount, setAmount] = useState('0.1');
  const [isSending, setIsSending] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const client = useSuiClient();

  const meme = memes.find(m => m.id === tipMemeId);

  const handleSendTip = async () => {
    if (!meme || !address) return;

    setIsSending(true);
    try {
      const tx = new Transaction();
      // Amount in SUI converted to MIST (1 SUI = 1,000,000,000 MIST)
      const amountInMist = BigInt(Math.floor(parseFloat(amount) * 1_000_000_000));
      
      // Split the SUI from gas
      const [coin] = tx.splitCoins(tx.gas, [amountInMist]);
      // Transfer to the owner
      tx.transferObjects([coin], meme.owner);

      console.log('Sending tip transaction via wallet...');
      const result = await signAndExecute({ transaction: tx });

      console.log('Tip tx submitted. Digest:', result.digest);
      await client.waitForTransaction({ digest: result.digest });

      setTxHash(result.digest);
      setTimeout(() => {
        setShowTipModal(false);
        setTxHash(null);
        setAmount('0.1');
      }, 3000);
    } catch (error) {
      console.error('Tip failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to send tip.');
    } finally {
      setIsSending(false);
    }
  };

  if (!showTipModal || !meme) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="yeti-card w-full max-w-md p-6 relative">
        {/* Close Button */}
        <button
          onClick={() => setShowTipModal(false)}
          className="absolute top-4 right-4 p-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-xl transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-yeti-gradient rounded-full flex items-center justify-center mx-auto mb-4">
            <Coins className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Tip the Creator</h2>
          <p className="text-slate-400 text-sm">
            Send SUI to reward {meme.owner.slice(0, 10)}... for this awesome meme!
          </p>
        </div>

        {/* Meme Preview */}
        <div className="bg-slate-900/50 rounded-2xl p-4 mb-6">
          <img src={meme.imageUrl} alt={meme.prompt} className="w-full h-32 object-cover rounded-xl mb-3" />
          <p className="text-white text-sm">{meme.prompt}</p>
        </div>

        {/* Amount Selection */}
        <div className="mb-6">
          <label className="text-sm text-slate-400 mb-2 block">Amount (SUI)</label>
          <div className="flex gap-2 mb-3">
            {['0.01', '0.1', '0.5', '1'].map((value) => (
              <button
                key={value}
                onClick={() => setAmount(value)}
                className={`flex-1 py-2 rounded-xl font-bold transition-all ${
                  amount === value
                    ? 'bg-purple-500/30 border border-purple-500/50 text-purple-300'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            step="0.01"
            min="0.01"
            className="yeti-input text-slate-100"
            placeholder="Custom amount"
          />
        </div>

        {/* Send Button */}
        {txHash ? (
          <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4 text-center">
            <p className="text-green-400 font-bold mb-2">✅ Tip Sent Successfully!</p>
            <p className="text-slate-400 text-xs font-mono break-all">{txHash}</p>
          </div>
        ) : (
          <button
            onClick={handleSendTip}
            disabled={isSending || !address}
            className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl font-bold text-white hover:from-amber-400 hover:to-orange-400 transition-all disabled:opacity-50"
          >
            {isSending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Coins className="w-5 h-5" />
                Send {amount} SUI
              </>
            )}
          </button>
        )}

        {!address && (
          <p className="text-center text-sm text-slate-400 mt-3">
            Connect wallet to send tips
          </p>
        )}
      </div>
    </div>
  );
};

export default TipModal;