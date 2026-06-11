import { useWallet } from "../contexts/WalletContext";
import { Wallet, LogOut, Loader2 } from "lucide-react";

export function ConnectButton() {
  const { address, loading, connect, disconnect, error } = useWallet();

  if (loading) {
    return (
      <button disabled className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-400 rounded-lg animate-pulse">
        <Loader2 className="w-4 h-4 animate-spin" />
        Connecting...
      </button>
    );
  }

  if (address) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end">
          <span className="text-xs text-gray-500 font-medium">Connected Wallet</span>
          <span className="text-sm font-semibold text-gray-900">
            {address.slice(0, 4)}...{address.slice(-4)}
          </span>
        </div>
        <button
          onClick={disconnect}
          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Disconnect"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={connect}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm transition-all active:scale-95"
      >
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </button>
      {error && <span className="text-[10px] text-red-500 max-w-[150px] truncate">{error}</span>}
    </div>
  );
}
