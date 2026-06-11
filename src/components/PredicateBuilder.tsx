import { useState } from 'react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { Clock, Calendar, ShieldCheck } from 'lucide-react';

export type PredicateType = 'unconditional' | 'absolute' | 'relative';

interface PredicateBuilderProps {
  onPredicateChange: (predicate: StellarSdk.xdr.ClaimPredicate) => void;
}

export function PredicateBuilder({ onPredicateChange }: PredicateBuilderProps) {
  const [type, setType] = useState<PredicateType>('unconditional');
  const [value, setValue] = useState<string>('');

  const handleTypeChange = (newType: PredicateType) => {
    setType(newType);
    if (newType === 'unconditional') {
      onPredicateChange(StellarSdk.Claimant.predicateUnconditional());
    }
  };

  const handleValueChange = (val: string) => {
    setValue(val);
    if (type === 'absolute') {
      const timestamp = Math.floor(new Date(val).getTime() / 1000);
      if (!isNaN(timestamp)) {
        // "Claimable after X" is NOT(BeforeAbsoluteTime(X))
        onPredicateChange(
          StellarSdk.Claimant.predicateNot(
            StellarSdk.Claimant.predicateBeforeAbsoluteTime(timestamp.toString())
          )
        );
      }
    } else if (type === 'relative') {
      const seconds = parseInt(val);
      if (!isNaN(seconds)) {
        // "Claimable after X seconds" is NOT(BeforeRelativeTime(X))
        onPredicateChange(
          StellarSdk.Claimant.predicateNot(
            StellarSdk.Claimant.predicateBeforeRelativeTime(seconds.toString())
          )
        );
      }
    }
  };

  return (
    <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          Claim Condition
        </label>
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Time-Based Release</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(['unconditional', 'absolute', 'relative'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
              type === t
                ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {type !== 'unconditional' && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
          {type === 'absolute' ? (
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="datetime-local"
                value={value}
                onChange={(e) => handleValueChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          ) : (
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                placeholder="Seconds from now..."
                value={value}
                onChange={(e) => handleValueChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          )}
          <p className="mt-2 text-[11px] text-gray-500 flex items-start gap-1">
            <span className="mt-0.5">•</span>
            The recipient will only be able to claim the funds {type === 'absolute' ? 'after the specified date' : 'after the specified number of seconds has passed'}.
          </p>
        </div>
      )}

      {type === 'unconditional' && (
        <p className="text-[11px] text-gray-500 italic">
          Funds will be claimable immediately by the recipient.
        </p>
      )}
    </div>
  );
}
