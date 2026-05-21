import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface WalletContextType {
  connected: boolean;
  address: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType | null>(null);

export const useWalletContext = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWalletContext must be used within WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
  onWalletChange?: (connected: boolean, address: string | null) => void;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children, onWalletChange }) => {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);

  const connect = useCallback(async () => {
    try {
      // Check for Sui wallet extension
      const provider = (window as any). sui;

      if (provider?.isWallet && provider?.connect) {
        const result = await provider.connect();
        if (result?.address) {
          setConnected(true);
          setAddress(result.address);
          onWalletChange?.(true, result.address);
        }
      } else {
        // Simulate wallet connection for demo
        const demoAddress = '0x' + Math.random().toString(16).substr(2, 40);
        setConnected(true);
        setAddress(demoAddress);
        onWalletChange?.(true, demoAddress);
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  }, [onWalletChange]);

  const disconnect = useCallback(() => {
    setConnected(false);
    setAddress(null);
    onWalletChange?.(false, null);
  }, [onWalletChange]);

  return (
    <WalletContext.Provider value={{ connected, address, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
};

export default WalletProvider;