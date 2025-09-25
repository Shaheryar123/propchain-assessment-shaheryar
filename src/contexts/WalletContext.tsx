import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';


export interface WalletState {
  isConnected: boolean;
  address: string | null;
  isConnecting: boolean;
  error: string | null;
}

export interface WalletContextType extends WalletState {
  connectWallet: (onClose?: () => void) => Promise<void>;
  disconnectWallet: () => void;
  clearError: () => void;
}


const WalletContext = createContext<WalletContextType | undefined>(undefined);

// Custom hook to use wallet context
export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

// Provider component
interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    address: null,
    isConnecting: false,
    error: null,
  });

  const isMetaMaskInstalled = (): boolean => {
    return typeof window !== 'undefined' && typeof (window as any).ethereum !== 'undefined';
  };


  const connectWallet = async (onClose?: () => void): Promise<void> => {
    if (!isMetaMaskInstalled()) {
      setWalletState(prev => ({
        ...prev,
        error: 'MetaMask extension is not installed. Please install MetaMask to continue.',
      }));
      return;
    }

    setWalletState(prev => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      const accounts = await (window as any).ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts && accounts.length > 0) {
        const address = accounts[0];
        setWalletState(prev => ({
          ...prev,
          isConnected: true,
          address,
          isConnecting: false,
          error: null,
        }));

        localStorage.setItem('walletConnected', 'true');
        localStorage.setItem('walletAddress', address);
        onClose?.();
      }
    } catch (error: any) {
      let errorMessage = 'Failed to connect wallet';

      if (error.code === 4001) {
        errorMessage = 'You rejected the connection';
      } else if (error.code === -32002) {
        errorMessage = 'Connection request already pending';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setWalletState(prev => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
      }));
    }
  };

  const disconnectWallet = (): void => {
    setWalletState({
      isConnected: false,
      address: null,
      isConnecting: false,
      error: null,
    });

    localStorage.removeItem('walletConnected');
    localStorage.removeItem('walletAddress');
  };

  const clearError = (): void => {
    setWalletState(prev => ({
      ...prev,
      error: null,
    }));
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (!isMetaMaskInstalled()) return;

      try {
        
        const wasConnected = localStorage.getItem('walletConnected');
        const savedAddress = localStorage.getItem('walletAddress');

        if (wasConnected && savedAddress) {
          
          const accounts = await (window as any).ethereum.request({
            method: 'eth_accounts',
          });

          if (accounts && accounts.length > 0 && accounts.includes(savedAddress)) {
            setWalletState(prev => ({
              ...prev,
              isConnected: true,
              address: savedAddress,
            }));
          } else {
            
            disconnectWallet();
          }
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
        disconnectWallet();
      }
    };

    checkConnection();
  }, []);

  
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        
        disconnectWallet();
      } else if (accounts[0] !== walletState.address) {
        
        setWalletState(prev => ({
          ...prev,
          address: accounts[0],
        }));
        localStorage.setItem('walletAddress', accounts[0]);
      }
    };

    const handleChainChanged = () => {
      
      window.location.reload();
    };

    
    (window as any).ethereum.on('accountsChanged', handleAccountsChanged);
    (window as any).ethereum.on('chainChanged', handleChainChanged);

    
    return () => {
      if ((window as any).ethereum.removeListener) {
        (window as any).ethereum.removeListener('accountsChanged', handleAccountsChanged);
        (window as any).ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [walletState.address]);

  const contextValue: WalletContextType = {
    ...walletState,
    connectWallet,
    disconnectWallet,
    clearError,
  };

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
};


export const formatWalletAddress = (address: string | null): string => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};
