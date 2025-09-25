import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { useWallet, formatWalletAddress } from '../../contexts/WalletContext';
import metamaskLogo from '../../assets/metamask-logo.png';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const [isClosing, setIsClosing] = useState(false);
  const { 
    isConnected, 
    address, 
    isConnecting, 
    error, 
    connectWallet, 
    disconnectWallet, 
    clearError 
  } = useWallet();

  const handleConnectMetaMask = async () => {
    clearError();
    await connectWallet(handleClose);
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      clearError();
      onClose();
    }, 200);
  };

  const handleDisconnect = () => {
    disconnectWallet();
    handleClose();
  };

  const handleInstallMetaMask = () => {
    window.open('https://metamask.io/download/', '_blank');
  };

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const modalContent = (
    <div 
      className={`modal-overlay bg-black/70 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-300 ${
        isClosing ? 'opacity-0' : 'opacity-100 animate-fade-in'
      }`}
      style={{ 
        alignItems: 'center', 
        justifyContent: 'center',
        display: 'flex'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className={`bg-white/95 backdrop-blur-md rounded-xl shadow-2xl max-w-md w-full p-6 relative border border-white/20 ${
        isClosing ? 'animate-modal-exit' : 'animate-modal-enter'
      }`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            {isConnected ? 'Wallet Connected' : 'Connect a Wallet'}
          </h3>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {isConnected && address ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center p-6 bg-emerald-50 rounded-lg">
              <CheckCircle className="w-8 h-8 text-emerald-500 mr-3" />
              <div className="text-center">
                <div className="text-sm text-emerald-600 font-medium">Connected to MetaMask</div>
                <div className="text-lg font-mono text-gray-900 mt-1">
                  {formatWalletAddress(address)}
                </div>
              </div>
            </div>
            
            <button
              onClick={handleDisconnect}
              className="w-full bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              Disconnect Wallet
            </button>
          </div>
        ) : (
          <div className="space-y-4">
           
           

           
            <div className="space-y-3">
              <div className="text-center text-gray-600 mb-4">
                Choose a wallet to connect to PropChain
              </div>

              <button
                onClick={handleConnectMetaMask}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-4 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group hover:shadow-lg hover:scale-[1.02] transform"
              >
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10  rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow border border-gray-100">
                      <img src={metamaskLogo} alt="MetaMask" className="w-6 h-6 object-contain" />
                    </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">MetaMask</div>
                    <div className="text-sm text-gray-500">
                      {typeof window !== 'undefined' && (window as any).ethereum?.isMetaMask 
                        ? 'Detected' 
                        : 'Browser wallet'}
                    </div>
                  </div>
                </div>
                
                {isConnecting ? (
                  <Loader className="w-5 h-5 text-blue-500 animate-spin" />
                ) : (
                  <div className="text-blue-600 group-hover:translate-x-1 transition-transform">
                    →
                  </div>
                )}
              </button>
            </div>
            {error && (
              <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-red-800">Connection Error</div>
                  <div className="text-sm text-red-700 mt-1">{error}</div>
                  {error.includes('install MetaMask') && (
                    <button
                      onClick={handleInstallMetaMask}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 transition-colors"
                    >
                      <span>Install MetaMask</span>
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800">
                <div className="font-medium mb-1">New to wallets?</div>
                <div className="text-blue-700">
                  A wallet is used to send, receive, and store digital assets. 
                  MetaMask is a popular choice for interacting with blockchain applications.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  
  return createPortal(modalContent, document.body);
};
