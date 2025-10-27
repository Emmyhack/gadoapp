import React, {createContext, useContext, useMemo, ReactNode} from 'react';
import {Connection, clusterApiUrl} from '@solana/web3.js';

// Solana configuration
const SOLANA_NETWORK = 'devnet'; // Change to 'mainnet-beta' for production
const RPC_ENDPOINTS = [
  'https://api.devnet.solana.com',
  'https://devnet.helius-rpc.com/?api-key=7c128dba-91b3-4bc8-a111-6dd41c07bc55',
  clusterApiUrl(SOLANA_NETWORK),
];

interface SolanaContextType {
  connection: Connection;
  network: string;
  rpcEndpoint: string;
  switchRpcEndpoint: () => void;
}

const SolanaContext = createContext<SolanaContextType | undefined>(undefined);

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: React.FC<SolanaProviderProps> = ({children}) => {
  const [currentRpcIndex, setCurrentRpcIndex] = React.useState(0);

  const connection = useMemo(() => {
    const endpoint = RPC_ENDPOINTS[currentRpcIndex] || RPC_ENDPOINTS[0];
    return new Connection(endpoint, 'confirmed');
  }, [currentRpcIndex]);

  const switchRpcEndpoint = () => {
    setCurrentRpcIndex((prev) => (prev + 1) % RPC_ENDPOINTS.length);
  };

  const value = useMemo(
    () => ({
      connection,
      network: SOLANA_NETWORK,
      rpcEndpoint: RPC_ENDPOINTS[currentRpcIndex] || RPC_ENDPOINTS[0],
      switchRpcEndpoint,
    }),
    [connection, currentRpcIndex],
  );

  return (
    <SolanaContext.Provider value={value}>{children}</SolanaContext.Provider>
  );
};

export const useSolana = (): SolanaContextType => {
  const context = useContext(SolanaContext);
  if (!context) {
    throw new Error('useSolana must be used within a SolanaProvider');
  }
  return context;
};