import * as StellarSdk from "@stellar/stellar-sdk";

export const NETWORK = import.meta.env.VITE_STELLAR_NETWORK || "testnet";

export const config = {
  testnet: {
    horizonUrl: "https://horizon-testnet.stellar.org",
    rpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: StellarSdk.Networks.TESTNET,
    friendbotUrl: "https://friendbot.stellar.org",
  },
  public: {
    horizonUrl: "https://horizon.stellar.org",
    rpcUrl: "https://soroban-rpc.stellar.org", // Example RPC URL
    networkPassphrase: StellarSdk.Networks.PUBLIC,
    friendbotUrl: null,
  },
}[NETWORK as "testnet" | "public"];

export const horizon = new StellarSdk.Horizon.Server(config.horizonUrl);
