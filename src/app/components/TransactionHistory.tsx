import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { History, Trash2, ChevronDown, ChevronUp, X } from 'lucide-react';

export default function TransactionHistory() {
  const { transactions, clearTransactions } = useGame();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | string>('all');

  const getTransactionIcon = (type: string) => {
    if (type.includes('win') || type.includes('blackjack')) return '💰';
    if (type.includes('loss')) return '💸';
    if (type.includes('push')) return '🤝';
    if (type.includes('reset')) return '🔄';
    if (type.includes('added')) return '👤';
    return '📝';
  };

  const getTransactionColor = (type: string) => {
    if (type.includes('win') || type.includes('blackjack')) return 'text-green-400';
    if (type.includes('loss')) return 'text-red-400';
    if (type.includes('push')) return 'text-yellow-400';
    return 'text-white/70';
  };

  const filteredTransactions = filter === 'all'
    ? transactions
    : transactions.filter(t => t.playerId === filter);

  // Properly deduplicate players by ID
  const playersMap = new Map<string, { id: string; name: string }>();
  transactions.forEach(t => {
    if (!playersMap.has(t.playerId)) {
      playersMap.set(t.playerId, { id: t.playerId, name: t.playerName });
    }
  });
  const players = Array.from(playersMap.values());

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full shadow-lg transition-all flex items-center gap-2 z-50"
      >
        <History className="w-6 h-6" />
        <span className="font-medium">History</span>
        {transactions.length > 0 && (
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-sm">
            {transactions.length}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-xl border border-purple-500/20 max-w-3xl w-full max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <History className="w-6 h-6" />
              Transaction History
            </h2>
            <p className="text-white/70 text-sm mt-1">
              {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} recorded
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 border-b border-white/10">
          <div className="flex gap-2 items-center">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="flex-1 px-4 py-2 bg-slate-800 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='rgba(255,255,255,0.5)' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem',
              }}
            >
              <option value="all" style={{ backgroundColor: '#1e293b', color: 'white' }}>All Players</option>
              {players.map((player) => (
                <option key={player.id} value={player.id} style={{ backgroundColor: '#1e293b', color: 'white' }}>
                  {player.name}
                </option>
              ))}
            </select>
            {transactions.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Clear all transaction history?')) {
                    clearTransactions();
                  }
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <p className="text-white/70">No transactions yet</p>
              <p className="text-white/50 text-sm mt-1">
                Start playing to see your transaction history
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">{getTransactionIcon(transaction.type)}</span>
                        <span className="font-medium text-white">{transaction.playerName}</span>
                      </div>
                      <p className="text-white/70 text-sm">{transaction.description}</p>
                      <p className="text-white/50 text-xs mt-1">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className={`font-bold text-lg ${getTransactionColor(transaction.type)}`}>
                      {transaction.amount > 0 ? '+' : ''}${transaction.amount.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
