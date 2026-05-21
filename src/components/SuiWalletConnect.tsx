import React, { useState } from 'react';
import { Wallet, LogOut, Copy, Check, ChevronDown } from 'lucide-react';
import { useCurrentAccount, useDisconnectWallet, ConnectModal, useSuiClientContext } from '@mysten/dapp-kit';

export const SuiWalletConnect: React.FC = () => {
  const account = useCurrentAccount();
  const address = account?.address || null;
  const connected = !!account;

  const { selectNetwork, network } = useSuiClientContext();
  const { mutate: disconnect } = useDisconnectWallet();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleConnect = () => {
    setShowConnectModal(true);
  };

  const handleDisconnect = () => {
    disconnect();
    setShowDropdown(false);
  };

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  return (
    <>
      {connected && address ? (
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800/80 border border-purple-500/30 rounded-2xl hover:bg-slate-700/80 transition-all"
          >
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-mono text-sm">{formatAddress(address)}</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {showDropdown && (
            <div className="absolute top-full right-0 mt-2 w-64 yeti-card p-4 z-50">
              <div className="mb-4">
                <p className="text-xs text-slate-400 mb-1">Connected Wallet</p>
                <p className="font-mono text-sm text-purple-400 break-all">{address}</p>
              </div>
              <button
                onClick={copyAddress}
                className="flex items-center gap-2 w-full px-3 py-2 bg-slate-700/50 rounded-xl text-sm text-slate-300 hover:bg-slate-600/50 transition-all mb-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Address'}
              </button>
              <div className="mb-4">
                <p className="text-xs text-slate-400 mb-2">Network</p>
                <select
                  value={network}
                  onChange={(e) => selectNetwork(e.target.value as 'mainnet' | 'testnet')}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/30 rounded-xl text-sm text-slate-300"
                >
                  <option value="testnet">Sui Testnet</option>
                  <option value="mainnet">Sui Mainnet</option>
                </select>
              </div>
              <button
                onClick={handleDisconnect}
                className="flex items-center gap-2 w-full px-3 py-2 bg-red-500/20 border border-red-500/30 rounded-xl text-sm text-red-400 hover:bg-red-500/30 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Disconnect
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={handleConnect}
          className="flex items-center gap-2 px-6 py-3 bg-yeti-gradient rounded-2xl font-bold text-white hover:shadow-lg hover:shadow-purple-500/30 transition-all"
        >
          <Wallet className="w-5 h-5" />
          Connect Wallet
        </button>
      )}

      {/* Connect Modal */}
      <ConnectModal
        open={showConnectModal}
        onOpenChange={(isOpen) => setShowConnectModal(isOpen)}
      />
    </>
  );
};

export default SuiWalletConnect;