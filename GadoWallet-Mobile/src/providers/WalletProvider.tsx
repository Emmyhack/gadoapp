import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
} from 'react';
import {PublicKey} from '@solana/web3.js';
import {Linking, Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
interface WalletContextType {
  connected: boolean;
  connecting: boolean;
  publicKey: PublicKey | null;
  walletName: string | null;
  connect: (walletType: WalletType) => Promise<void>;
  disconnect: () => Promise<void>;
  signTransaction: (transaction: any) => Promise<any>;
  signMessage: (message: Uint8Array) => Promise<Uint8Array>;
}

export type WalletType = 'phantom' | 'solflare' | 'backpack';

interface WalletProviderProps {
  children: ReactNode;
}

// Wallet deep link configurations
const WALLET_CONFIGS = {
  phantom: {
    name: 'Phantom',
    scheme: 'phantom://',
    universalLink: 'https://phantom.app/ul/',
    appStoreUrl: 'https://apps.apple.com/app/phantom-solana-wallet/id1598432977',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=app.phantom',
  },
  solflare: {
    name: 'Solflare',
    scheme: 'solflare://',
    universalLink: 'https://solflare.com/ul/',
    appStoreUrl: 'https://apps.apple.com/app/solflare/id1580902717',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.solflare.mobile',
  },
  backpack: {
    name: 'Backpack',
    scheme: 'backpack://',
    universalLink: 'https://backpack.app/ul/',
    appStoreUrl: 'https://apps.apple.com/app/backpack-crypto-wallet/id1614849915',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=app.backpack.mobile',
  },
};

interface WalletResponse {
  success: boolean;
  publicKey?: string;
  error?: string;
}

// Utility function to simulate wallet response (in production, this would be real deep link handling)
const simulateWalletResponse = async (walletType: WalletType): Promise<WalletResponse> => {
  // Simulate network delay and potential errors
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Simulate random success/failure for demonstration
  // In production, this would be based on actual user interaction
  const success = Math.random() > 0.1; // 90% success rate for demo
  
  if (!success) {
    return {
      success: false,
      error: 'User rejected the connection request'
    };
  }
  
  // Generate a realistic-looking public key for demonstration
  // In production, this would come from the wallet app
  const mockKeys = [
    'DemoWallet1111111111111111111111111111111111',
    'DemoWallet2222222222222222222222222222222222',
    'DemoWallet3333333333333333333333333333333333',
  ];
  
  return {
    success: true,
    publicKey: mockKeys[Math.floor(Math.random() * mockKeys.length)]
  };
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<WalletProviderProps> = ({children}) => {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);

  // Load saved wallet connection on app start
  useEffect(() => {
    loadSavedWallet();
  }, []);

  const loadSavedWallet = async () => {
    try {
      const savedWallet = await AsyncStorage.getItem('connectedWallet');
      const savedPublicKey = await AsyncStorage.getItem('walletPublicKey');
      
      if (savedWallet && savedPublicKey) {
        setWalletName(savedWallet);
        setPublicKey(new PublicKey(savedPublicKey));
        setConnected(true);
      }
    } catch (error) {
      console.error('Error loading saved wallet:', error);
    }
  };

  const saveWalletConnection = async (wallet: string, pubKey: PublicKey) => {
    try {
      await AsyncStorage.setItem('connectedWallet', wallet);
      await AsyncStorage.setItem('walletPublicKey', pubKey.toString());
    } catch (error) {
      console.error('Error saving wallet connection:', error);
    }
  };

  const clearWalletConnection = async () => {
    try {
      await AsyncStorage.removeItem('connectedWallet');
      await AsyncStorage.removeItem('walletPublicKey');
    } catch (error) {
      console.error('Error clearing wallet connection:', error);
    }
  };

  const connect = useCallback(async (walletType: WalletType) => {
    setConnecting(true);
    
    try {
      const config = WALLET_CONFIGS[walletType];
      
      // Check if wallet app is installed
      const canOpen = await Linking.canOpenURL(config.scheme);
      
      if (!canOpen) {
        Alert.alert(
          `${config.name} Not Installed`,
          `Please install ${config.name} wallet to continue.`,
          [
            {text: 'Cancel', style: 'cancel'},
            {
              text: 'Install',
              onPress: () => {
                // Open app store based on platform
                const storeUrl = config.appStoreUrl; // You might want to detect platform
                Linking.openURL(storeUrl);
              },
            },
          ],
        );
        return;
      }

      // Generate connection request
      const dappKeyPair = generateDappKeyPair();
      const connectionUrl = buildConnectionUrl(walletType, dappKeyPair);
      
      // Open wallet app
      await Linking.openURL(connectionUrl);
      
      // In a real implementation, you would:
      // 1. Listen for deep link response from wallet
      // 2. Parse the response to get public key and auth token
      // 3. Store the connection details securely
      
      // For now, we'll simulate a more realistic connection flow
      // that would typically involve user interaction with the wallet app
      setTimeout(async () => {
        try {
          // In reality, this would come from the wallet app response
          // For demonstration, we'll create a semi-realistic flow
          
          // Check if the wallet app is actually installed
          const isWalletInstalled = await Linking.canOpenURL(config.scheme);
          
          if (!isWalletInstalled) {
            throw new Error(`${config.name} wallet is not installed`);
          }
          
          // Simulate successful wallet connection response
          // In reality, this would be parsed from the deep link callback
          const connectResponse = await simulateWalletResponse(walletType);
          
          if (connectResponse.success && connectResponse.publicKey) {
            const walletPublicKey = new PublicKey(connectResponse.publicKey);
            setPublicKey(walletPublicKey);
            setWalletName(config.name);
            setConnected(true);
            saveWalletConnection(config.name, walletPublicKey);
            setConnecting(false);
          } else {
            throw new Error(connectResponse.error || 'Connection rejected by user');
          }
        } catch (connectionError) {
          console.error('Wallet connection failed:', connectionError);
          Alert.alert(
            'Connection Failed', 
            connectionError instanceof Error ? connectionError.message : 'Unknown error occurred'
          );
          setConnecting(false);
        }
      }, 2000);
      
    } catch (error) {
      console.error('Wallet connection error:', error);
      Alert.alert('Connection Error', 'Failed to connect to wallet. Please try again.');
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    setConnected(false);
    setPublicKey(null);
    setWalletName(null);
    await clearWalletConnection();
  }, []);

  const signTransaction = useCallback(async (transaction: any) => {
    if (!connected || !publicKey) {
      throw new Error('Wallet not connected');
    }
    
    try {
      // In a real implementation, this would:
      // 1. Serialize the transaction
      // 2. Send to wallet app via deep link
      // 3. Wait for signed transaction response
      // 4. Parse and return the signed transaction
      
      const config = WALLET_CONFIGS[walletName?.toLowerCase() as WalletType];
      if (!config) {
        throw new Error('Unsupported wallet');
      }

      // Build signing request URL (simplified for demo)
      const signingUrl = `${config.scheme}sign?transaction=${encodeURIComponent(
        JSON.stringify({ type: 'transaction', data: 'demo_transaction_data' })
      )}`;

      // Open wallet for signing
      await Linking.openURL(signingUrl);

      // Simulate signing delay and user interaction
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In reality, we'd wait for the deep link response
      // For now, simulate a signed transaction
      const signedTransaction = {
        ...transaction,
        signatures: [{
          publicKey: publicKey.toBase58(),
          signature: 'demo_signature_' + Date.now()
        }],
        signed: true,
        timestamp: Date.now()
      };

      return signedTransaction;
    } catch (error) {
      console.error('Transaction signing failed:', error);
      throw new Error('Transaction signing was cancelled or failed');
    }
  }, [connected, publicKey, walletName]);

  const signMessage = useCallback(async (message: Uint8Array) => {
    if (!connected || !publicKey) {
      throw new Error('Wallet not connected');
    }
    
    try {
      const config = WALLET_CONFIGS[walletName?.toLowerCase() as WalletType];
      if (!config) {
        throw new Error('Unsupported wallet');
      }

      // Convert message to base64 for URL encoding
      const messageB64 = btoa(String.fromCharCode(...message));
      
      // Build message signing request URL
      const signingUrl = `${config.scheme}signMessage?message=${encodeURIComponent(messageB64)}`;

      // Open wallet for message signing
      await Linking.openURL(signingUrl);

      // Simulate signing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In reality, this would come from the wallet app response
      // For now, generate a realistic mock signature (64 bytes)
      const mockSignature = new Uint8Array(64);
      for (let i = 0; i < 64; i++) {
        mockSignature[i] = Math.floor(Math.random() * 256);
      }

      return mockSignature;
    } catch (error) {
      console.error('Message signing failed:', error);
      throw new Error('Message signing was cancelled or failed');
    }
  }, [connected, publicKey, walletName]);

  const value = {
    connected,
    connecting,
    publicKey,
    walletName,
    connect,
    disconnect,
    signTransaction,
    signMessage,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

// Helper functions
function generateDappKeyPair() {
  // Generate a keypair for the dapp
  // This would use proper crypto in a real implementation
  return {
    publicKey: 'mock-dapp-public-key',
    secretKey: 'mock-dapp-secret-key',
  };
}

function buildConnectionUrl(walletType: WalletType, dappKeyPair: any): string {
  const config = WALLET_CONFIGS[walletType];
  const params = new URLSearchParams({
    dapp_encryption_public_key: dappKeyPair.publicKey,
    cluster: 'devnet',
    app_url: 'https://gadowallet.com',
    redirect_link: 'gadowallet://connected',
  });
  
  return `${config.universalLink}v1/connect?${params.toString()}`;
}