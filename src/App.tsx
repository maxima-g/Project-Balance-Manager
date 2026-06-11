import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { CreateBalanceForm } from './components/CreateBalanceForm';
import { ClaimableBalanceList } from './components/ClaimableBalanceList';
import { TransactionHistory } from './components/TransactionHistory';
import { useWallet } from './contexts/WalletContext';
import { horizon } from './lib/stellar';
import { Send, Download, LayoutDashboard, Wallet, TrendingUp, ShieldCheck, History } from 'lucide-react';

function App() {
  const { address } = useWallet();
  const [activeTab, setActiveTab] = useState<'create' | 'claim' | 'history'>('create');
  const [balance, setBalance] = useState<string | null>(null);

  const formatBalance = (val: string | null) => {
    if (!val) return '0.00';
    const [int, dec] = val.split('.');
    const formattedInt = parseInt(int).toLocaleString();
    return dec ? `${formattedInt}.${dec}` : formattedInt;
  };

  useEffect(() => {
    if (address) {
      horizon
        .loadAccount(address)
        .then((account) => {
          const native = account.balances.find((b) => b.asset_type === 'native');
          setBalance(native?.balance || '0');
        })
        .catch(() => setBalance('0'));
    }
  }, [address]);

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-20 items-start">
          {/* Left Column: Info & Stats */}
          <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard</h2>
              <p className="text-gray-500 font-medium">Manage your claimable balances with precision.</p>
            </div>

            <div className="grid gap-4">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total Balance</span>
                </div>
                <div className="flex items-baseline gap-2 overflow-hidden">
                  <span 
                    className={`font-black text-gray-900 tabular-nums truncate transition-all ${
                      balance && balance.length > 12 ? 'text-2xl' : 'text-4xl'
                    }`}
                    title={balance || '0.00'}
                  >
                    {formatBalance(balance)}
                  </span>
                  <span className="text-lg font-bold text-gray-400 shrink-0">XLM</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-xl shadow-blue-100 text-white">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-blue-100 uppercase tracking-wider">Network Status</span>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className="text-blue-100">Network</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-md">Testnet</span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className="text-blue-100">Protocol</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-md">v22</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Quick Actions
              </h3>
              <div className="space-y-2">
                <button 
                  onClick={() => setActiveTab('create')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    activeTab === 'create' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">Create New Balance</span>
                  <Send className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setActiveTab('claim')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    activeTab === 'claim' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">Claim Available</span>
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    activeTab === 'history' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">View Activity</span>
                  <History className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Main Content */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm min-h-[600px] flex flex-col overflow-hidden">
              <div className="flex items-center p-2 bg-gray-50/50 m-4 rounded-2xl border border-gray-100">
                <button
                  onClick={() => setActiveTab('create')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    activeTab === 'create' ? 'bg-white shadow-sm text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
                <button
                  onClick={() => setActiveTab('claim')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    activeTab === 'claim' ? 'bg-white shadow-sm text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Receive
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    activeTab === 'history' ? 'bg-white shadow-sm text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <History className="w-4 h-4" />
                  Activity
                </button>
              </div>

              <div className="flex-1 p-8 overflow-y-auto">
                {!address ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center animate-bounce">
                      <LayoutDashboard className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-gray-900">Connect to Get Started</h3>
                      <p className="text-gray-500 max-w-xs mx-auto">Connect your Freighter wallet to manage your claimable balances on Stellar.</p>
                    </div>
                  </div>
                ) : activeTab === 'create' ? (
                  <CreateBalanceForm />
                ) : activeTab === 'claim' ? (
                  <ClaimableBalanceList />
                ) : (
                  <TransactionHistory />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
