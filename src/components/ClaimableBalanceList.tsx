import { useEffect, useState, useCallback } from 'react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { useWallet } from '../contexts/WalletContext';
import { horizon, config } from '../lib/stellar';
import { Download, RefreshCw, Clock, Lock, Unlock, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Balance {
  id: string;
  asset: string;
  amount: string;
  sponsor: string;
  last_modified_time: string;
  isClaimable: boolean;
  claimableAt?: Date;
}

export function ClaimableBalanceList() {
  const { address, sign } = useWallet();
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  const fetchBalances = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    try {
      const response = await horizon.claimableBalances().claimant(address).call();
      const records = response.records.map((r: any) => {
        const claimant = r.claimants.find((c: any) => c.destination === address);
        const { isClaimable, claimableAt } = checkClaimable(claimant.predicate, r.last_modified_time);
        
        return {
          id: r.id,
          asset: r.asset,
          amount: r.amount,
          sponsor: r.sponsor,
          last_modified_time: r.last_modified_time,
          isClaimable,
          claimableAt,
        };
      });
      setBalances(records);
    } catch (err) {
      console.error('Failed to fetch balances:', err);
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const checkClaimable = (predicate: any, lastModified: string) => {
    // Simple predicate check for the demo
    // Horizon predicate JSON: { not: { before_absolute_time: "..." } }
    if (predicate.unconditional) return { isClaimable: true };

    if (predicate.not?.before_absolute_time) {
      const target = new Date(predicate.not.before_absolute_time);
      return { isClaimable: new Date() >= target, claimableAt: target };
    }

    if (predicate.not?.before_relative_time) {
      const seconds = parseInt(predicate.not.before_relative_time);
      const target = new Date(new Date(lastModified).getTime() + seconds * 1000);
      return { isClaimable: new Date() >= target, claimableAt: target };
    }

    return { isClaimable: false }; // Default for complex/unhandled predicates
  };

  const handleClaim = async (balanceId: string) => {
    if (!address) return;
    setClaimingId(balanceId);
    setStatus({ type: 'idle', message: '' });

    try {
      const sourceAccount = await horizon.loadAccount(address);
      const tx = new StellarSdk.TransactionBuilder(sourceAccount, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: config.networkPassphrase,
      })
        .addOperation(
          StellarSdk.Operation.claimClaimableBalance({
            balanceId: balanceId,
          })
        )
        .setTimeout(180)
        .build();

      const signedXdr = await sign(tx.toXDR(), config.networkPassphrase);
      await horizon.submitTransaction(
        StellarSdk.TransactionBuilder.fromXDR(signedXdr as string, config.networkPassphrase) as StellarSdk.Transaction
      );

      setStatus({ type: 'success', message: 'Balance claimed successfully!' });
      fetchBalances();
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', message: err.message || 'Failed to claim balance.' });
    } finally {
      setClaimingId(null);
    }
  };

  if (!address) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Download className="w-6 h-6 text-blue-600" />
          Available to Claim
        </h2>
        <button
          onClick={fetchBalances}
          disabled={loading}
          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
          title="Refresh List"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {status.message && (
        <div className={`p-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-4 duration-300 ${
          status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
        }`}>
          {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-semibold">{status.message}</p>
        </div>
      )}

      {balances.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <Clock className="w-12 h-12 text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">No claimable balances found for this account.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {balances.map((b) => (
            <div
              key={b.id}
              className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    b.isClaimable ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {b.isClaimable ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">{b.amount}</span>
                      <span className="text-sm font-bold text-gray-400">XLM</span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium truncate max-w-[200px]">
                      From: {b.sponsor.slice(0, 8)}...{b.sponsor.slice(-8)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  {!b.isClaimable && b.claimableAt && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-[11px] font-bold rounded-full border border-amber-100">
                      <Clock className="w-3 h-3" />
                      Locked until {b.claimableAt.toLocaleString()}
                    </span>
                  )}
                  {b.isClaimable && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-[11px] font-bold rounded-full border border-green-100">
                      <CheckCircle2 className="w-3 h-3" />
                      Ready to Claim
                    </span>
                  )}
                  <button
                    onClick={() => handleClaim(b.id)}
                    disabled={!b.isClaimable || claimingId === b.id}
                    className={`px-6 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                      !b.isClaimable
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : claimingId === b.id
                        ? 'bg-blue-100 text-blue-400'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-95'
                    }`}
                  >
                    {claimingId === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    {claimingId === b.id ? 'Claiming...' : 'Claim Assets'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
