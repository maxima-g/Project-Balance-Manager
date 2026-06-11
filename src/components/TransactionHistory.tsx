import { useEffect, useState, useCallback } from 'react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { useWallet } from '../contexts/WalletContext';
import { horizon } from '../lib/stellar';
import { History, ArrowUpRight, ArrowDownLeft, ExternalLink, Clock, RefreshCw } from 'lucide-react';

interface Operation {
  id: string;
  type: string;
  created_at: string;
  transaction_hash: string;
  amount?: string;
  asset?: string;
  successful: boolean;
}

export function TransactionHistory() {
  const { address } = useWallet();
  const [operations, setOperations] = useState<Operation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    try {
      const response = await horizon.operations()
        .forAccount(address)
        .order('desc')
        .limit(20)
        .call();
      
      const records = response.records.map((r: any) => ({
        id: r.id,
        type: r.type,
        created_at: r.created_at,
        transaction_hash: r.transaction_hash,
        amount: r.amount,
        asset: r.asset_code || 'XLM',
        successful: r.transaction_successful,
      }));
      
      setOperations(records);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getOpDetails = (op: Operation) => {
    switch (op.type) {
      case 'create_claimable_balance':
        return {
          label: 'Created Balance',
          icon: <ArrowUpRight className="w-4 h-4 text-blue-600" />,
          color: 'bg-blue-50',
        };
      case 'claim_claimable_balance':
        return {
          label: 'Claimed Balance',
          icon: <ArrowDownLeft className="w-4 h-4 text-green-600" />,
          color: 'bg-green-50',
        };
      case 'payment':
        return {
          label: 'Payment Sent',
          icon: <ArrowUpRight className="w-4 h-4 text-gray-600" />,
          color: 'bg-gray-50',
        };
      default:
        return {
          label: op.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          icon: <History className="w-4 h-4 text-gray-400" />,
          color: 'bg-gray-50',
        };
    }
  };

  if (!address) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <History className="w-6 h-6 text-blue-600" />
          Recent Activity
        </h2>
        <button
          onClick={fetchHistory}
          disabled={loading}
          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {operations.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <History className="w-12 h-12 text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">No recent activity found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {operations.map((op) => {
            const details = getOpDetails(op);
            return (
              <div
                key={op.id}
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${details.color}`}>
                    {details.icon}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{details.label}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] font-medium text-gray-400">
                        {new Date(op.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {op.amount && (
                    <div className="text-right">
                      <p className="text-sm font-black text-gray-900">{op.amount}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{op.asset}</p>
                    </div>
                  )}
                  <a
                    href={`https://stellar.expert/explorer/testnet/tx/${op.transaction_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="View on Explorer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
