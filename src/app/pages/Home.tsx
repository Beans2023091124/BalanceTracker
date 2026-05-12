import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Plus, Trash2, DollarSign, Users, RotateCcw } from 'lucide-react';
import TransactionHistory from '../components/TransactionHistory';

export default function Home() {
  const { players, addPlayer, removePlayer, resetAllBalances, clearAllPlayers } = useGame();
  const [newPlayerName, setNewPlayerName] = useState('');
  const [startingBalance, setStartingBalance] = useState('1000');
  const [resetBalance, setResetBalance] = useState('1000');

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlayerName.trim() && startingBalance) {
      addPlayer(newPlayerName.trim(), parseFloat(startingBalance));
      setNewPlayerName('');
    }
  };

  const handleResetBalances = () => {
    if (resetBalance && parseFloat(resetBalance) > 0) {
      resetAllBalances(parseFloat(resetBalance));
    }
  };

  const totalBalance = players.reduce((sum, player) => sum + player.balance, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <h1 className="text-3xl font-bold text-white mb-2">Card Game Tracker</h1>
        <p className="text-white/70">
          Manage your players and track balances for live card games
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add New Player
          </h2>
          <form onSubmit={handleAddPlayer} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Player Name
              </label>
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Enter player name"
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Starting Balance
              </label>
              <input
                type="number"
                value={startingBalance}
                onChange={(e) => setStartingBalance(e.target.value)}
                placeholder="1000"
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-medium"
            >
              Add Player
            </button>
          </form>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Quick Actions
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Reset All Balances
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={resetBalance}
                  onChange={(e) => setResetBalance(e.target.value)}
                  placeholder="1000"
                  min="0"
                  step="0.01"
                  className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <button
                  onClick={handleResetBalances}
                  disabled={players.length === 0}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
            <button
              onClick={clearAllPlayers}
              disabled={players.length === 0}
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Players
            </button>
            <div className="pt-4 border-t border-white/20">
              <div className="flex justify-between items-center text-white">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Total Players:
                </span>
                <span className="font-bold">{players.length}</span>
              </div>
              <div className="flex justify-between items-center text-white mt-2">
                <span className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Total Balance:
                </span>
                <span className="font-bold">${totalBalance.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Current Players
        </h2>
        {players.length === 0 ? (
          <p className="text-white/70 text-center py-8">
            No players added yet. Add a player to get started!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map((player) => (
              <div
                key={player.id}
                className="bg-white/10 rounded-lg p-4 border border-white/20 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-white">{player.name}</p>
                  <p className="text-2xl font-bold text-purple-400">
                    ${player.balance.toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => removePlayer(player.id)}
                  className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <TransactionHistory />
    </div>
  );
}
