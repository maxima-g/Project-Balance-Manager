import { useState } from 'react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { useWallet } from '../contexts/WalletContext';
import { horizon, config } from '../lib/stellar';
import { PredicateBuilder } from './PredicateBuilder';
import { Send, User, Coins, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export function CreateBalanceForm() {
  const { address, sign } = useWallet();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [predicate, setPredicate] = useState<StellarSdk.xdr.ClaimPredicate>(
    StellarSdk.Claimant.predicateUnconditional()
  );
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) {
      setStatus({ type: 'error', message: 'Please connect your wallet first.' });
      return;
    }

    setStatus({ type: 'loading', message: 'Preparing transaction...' });

    try {
      const sourceAccount = await horizon.loadAccount(address);
      
      const tx = new StellarSdk.TransactionBuilder(sourceAccount, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: config.networkPassphrase,
      })
        .addOperation(
          StellarSdk.Operation.createClaimableBalance({
            claimants: [
              new StellarSdk.Claimant(recipient, predicate)
            ],
            asset: StellarSdk.Asset.native(),
            amount: amount,
          })
        )
        .setTimeout(180)
        .build();

      setStatus({ type: 'loading', message: 'Please sign in Freighter...' });
      const signedXdr = await sign(tx.toXDR(), config.networkPassphrase);
      
      setStatus({ type: 'loading', message: 'Submitting to network...' });
      const result = await horizon.submitTransaction(
        StellarSdk.TransactionBuilder.fromXDR(signedXdr as string, config.networkPassphrase) as StellarSdk.Transaction
      );

      setStatus({
        type: 'success',
        message: `Success! Balance created. Hash: ${result.hash.slice(0, 8)}...`,
      });
      setRecipient('');
      setAmount('');
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', message: err.message || 'Failed to create balance.' });
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden">
      <div className="bg-blue-600 px-6 py-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Send className="w-5 h-5" />
          Create Claimable Balance
        </h2>
        <p className="text-blue-100 text-xs mt-1">Send funds with custom release conditions.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">Recipient Address</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="G..."
                required
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">Amount (XLM)</label>
            <div className="relative">
              <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                step="0.0000001"
                placeholder="0.00"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <PredicateBuilder onPredicateChange={setPredicate} />
        </div>

        <button
          type="submit"
          disabled={status.type === 'loading' || !address}
          className={`w-full py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
            status.type === 'loading' || !address
              ? 'bg-gray-300 shadow-none cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'
          }`}
        >
          {status.type === 'loading' ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {status.type === 'loading' ? 'Processing...' : 'Create Balance'}
        </button>

        {status.message && (
          <div className={`p-3 rounded-lg flex items-start gap-3 animate-in fade-in zoom-in-95 duration-200 ${
            status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {status.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <p className="text-sm font-medium leading-relaxed">{status.message}</p>
          </div>
        )}

        {!address && (
          <div className="p-3 bg-amber-50 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs font-medium text-amber-700">Connect your wallet to create a balance.</p>
          </div>
        )}
      </form>
    </div>
  );
}
