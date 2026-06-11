import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import freighter from "@stellar/freighter-api";

const {
  isConnected,
  isAllowed,
  setAllowed,
  getAddress,
  getNetwork,
  signTransaction,
  WatchWalletChanges,
} = freighter;

interface WalletContextType {
  address: string | null;
  network: string | null;
  loading: boolean;
  error: string | null;
  connect: () => Promise<string>;
  disconnect: () => void;
  sign: (xdr: string, networkPassphrase: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isManuallyDisconnected, setIsManuallyDisconnected] = useState(false);

  // Connection Checker
  const checkConnection = useCallback(async () => {
    if (isManuallyDisconnected) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const freighterConnected = await isConnected();
      if (!freighterConnected) {
        setError("Freighter not installed");
        setLoading(false);
        return;
      }

      const allowed = await isAllowed();
      if (allowed) {
        const { address: pubKey } = await getAddress();
        const net = await getNetwork();
        setAddress(pubKey);
        setNetwork(typeof net === 'string' ? net : net.network);
        setError(null);
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect to Freighter");
    } finally {
      setLoading(false);
    }
  }, [isManuallyDisconnected]);

  // Real-time Watcher
  useEffect(() => {
    if (isManuallyDisconnected) return;

    const watcher = new WatchWalletChanges();
    watcher.watch((params) => {
      if (params.error) {
        console.error("Freighter watcher error:", params.error);
        return;
      }
      
      if (params.address !== address) {
        setAddress(params.address);
      }
      
      const newNet = params.network;
      if (newNet !== network) {
        setNetwork(newNet);
      }
    });

    return () => watcher.stop();
  }, [address, network, isManuallyDisconnected]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const connect = useCallback(async () => {
    try {
      setLoading(true);
      const freighterConnected = await isConnected();
      if (!freighterConnected) {
        throw new Error("Freighter not installed");
      }

      await setAllowed();
      const { address: pubKey } = await getAddress();
      const net = await getNetwork();
      
      setAddress(pubKey);
      setNetwork(typeof net === 'string' ? net : net.network);
      setError(null);
      setIsManuallyDisconnected(false);
      return pubKey;
    } catch (err: any) {
      setError(err.message || "Failed to connect to Freighter");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setNetwork(null);
    setIsManuallyDisconnected(true);
  }, []);

  const sign = useCallback(async (xdr: string, networkPassphrase: string) => {
    const result = await signTransaction(xdr, { networkPassphrase });
    if (typeof result === 'string') return result;
    return result.signedTxXdr;
  }, []);

  return (
    <WalletContext.Provider value={{ address, network, loading, error, connect, disconnect, sign }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
