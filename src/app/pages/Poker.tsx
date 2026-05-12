import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Play, Plus, Trophy, RotateCcw, Diamond, UserX, Volume2, VolumeX, Coins } from 'lucide-react';
import { sounds } from '../utils/sounds';
import TransactionHistory from '../components/TransactionHistory';

interface PlayerBet {
  playerId: string;
  totalBet: number;
  currentRoundBet: number;
  isFolded: boolean;
}

export default function Poker() {
  const { players, updatePlayerBalance, addTransaction } = useGame();
  const [handActive, setHandActive] = useState(false);
  const [pot, setPot] = useState(0);
  const [playerBets, setPlayerBets] = useState<Map<string, PlayerBet>>(new Map());
  const [currentBet, setCurrentBet] = useState(0);
  const [actionAmount, setActionAmount] = useState<Map<string, string>>(new Map());
  const [selectedWinners, setSelectedWinners] = useState<Set<string>>(new Set());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [blindAmount, setBlindAmount] = useState('');
  const [useAntes, setUseAntes] = useState(false);

  const startHand = () => {
    const initialBets = new Map<string, PlayerBet>();
    let initialPot = 0;

    players.forEach((player) => {
      let anteAmount = 0;
      if (useAntes && blindAmount) {
        anteAmount = parseFloat(blindAmount);
        initialPot += anteAmount;
      }

      initialBets.set(player.id, {
        playerId: player.id,
        totalBet: anteAmount,
        currentRoundBet: anteAmount,
        isFolded: false,
      });
    });

    setPlayerBets(initialBets);
    setHandActive(true);
    setPot(initialPot);
    setCurrentBet(useAntes && blindAmount ? parseFloat(blindAmount) : 0);
    setActionAmount(new Map());
    setSelectedWinners(new Set());
    if (soundEnabled) sounds.chips();
  };

  const handleBet = (playerId: string, amount: number) => {
    const player = players.find((p) => p.id === playerId);
    if (!player || amount <= 0 || amount > player.balance) return;

    const playerBet = playerBets.get(playerId);
    if (!playerBet || playerBet.isFolded) return;

    const updatedBet: PlayerBet = {
      ...playerBet,
      totalBet: playerBet.totalBet + amount,
      currentRoundBet: playerBet.currentRoundBet + amount,
    };

    setPlayerBets(new Map(playerBets.set(playerId, updatedBet)));
    setPot(pot + amount);

    if (updatedBet.currentRoundBet > currentBet) {
      setCurrentBet(updatedBet.currentRoundBet);
    }

    setActionAmount(new Map(actionAmount.set(playerId, '')));
    if (soundEnabled) sounds.bet();
  };

  const handleCall = (playerId: string) => {
    const playerBet = playerBets.get(playerId);
    if (!playerBet || playerBet.isFolded) return;

    const amountToCall = currentBet - playerBet.currentRoundBet;
    if (amountToCall <= 0) return;

    const player = players.find((p) => p.id === playerId);
    if (!player || amountToCall > player.balance) return;

    const updatedBet: PlayerBet = {
      ...playerBet,
      totalBet: playerBet.totalBet + amountToCall,
      currentRoundBet: currentBet,
    };

    setPlayerBets(new Map(playerBets.set(playerId, updatedBet)));
    setPot(pot + amountToCall);
    if (soundEnabled) sounds.call();
  };

  const handleFold = (playerId: string) => {
    const playerBet = playerBets.get(playerId);
    if (!playerBet) return;

    const updatedBet: PlayerBet = {
      ...playerBet,
      isFolded: true,
    };

    setPlayerBets(new Map(playerBets.set(playerId, updatedBet)));
    if (soundEnabled) sounds.fold();
  };

  const toggleWinner = (playerId: string) => {
    const newWinners = new Set(selectedWinners);
    if (newWinners.has(playerId)) {
      newWinners.delete(playerId);
    } else {
      newWinners.add(playerId);
    }
    setSelectedWinners(newWinners);
  };

  const finishHand = () => {
    if (selectedWinners.size === 0) return;

    const potPerWinner = pot / selectedWinners.size;

    playerBets.forEach((bet) => {
      const player = players.find((p) => p.id === bet.playerId);
      if (!player) return;

      let newBalance = player.balance - bet.totalBet;
      const isWinner = selectedWinners.has(bet.playerId);

      if (isWinner) {
        newBalance += potPerWinner;
        const netWin = potPerWinner - bet.totalBet;
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'poker_win',
          amount: netWin,
          description: `Won poker hand: +$${potPerWinner.toFixed(2)} from pot (bet: $${bet.totalBet.toFixed(2)}, net: ${netWin >= 0 ? '+' : ''}$${netWin.toFixed(2)})`,
        });
        if (soundEnabled) sounds.win();
      } else {
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'poker_loss',
          amount: -bet.totalBet,
          description: `Lost poker hand: -$${bet.totalBet.toFixed(2)}`,
        });
      }

      updatePlayerBalance(bet.playerId, newBalance);
    });

    setHandActive(false);
    setPlayerBets(new Map());
    setPot(0);
    setCurrentBet(0);
    setActionAmount(new Map());
    setSelectedWinners(new Set());
  };

  const cancelHand = () => {
    setHandActive(false);
    setPlayerBets(new Map());
    setPot(0);
    setCurrentBet(0);
    setActionAmount(new Map());
    setSelectedWinners(new Set());
  };

  const newRound = () => {
    const updatedBets = new Map(playerBets);
    updatedBets.forEach((bet, playerId) => {
      updatedBets.set(playerId, {
        ...bet,
        currentRoundBet: 0,
      });
    });
    setPlayerBets(updatedBets);
    setCurrentBet(0);
    if (soundEnabled) sounds.chips();
  };

  const activePlayers = Array.from(playerBets.values()).filter((bet) => !bet.isFolded);

  if (players.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 text-center">
        <Diamond className="w-16 h-16 text-white/50 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">No Players Added</h2>
        <p className="text-white/70">
          Please add players from the Home page before starting a game.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Diamond className="w-8 h-8" />
            Poker
          </h1>
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              sounds.setEnabled(!soundEnabled);
            }}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>
        </div>
        <p className="text-white/70">
          {handActive
            ? 'Hand in progress - track bets and select winner(s) at the end'
            : 'Start a new hand to begin tracking bets'}
        </p>
      </div>

      {handActive && (
        <div className="bg-gradient-to-br from-purple-900/30 to-black/40 backdrop-blur-sm rounded-xl p-8 border border-purple-500/30 text-center">
          <div className="text-white/70 text-sm mb-2">Current Pot</div>
          <div className="text-5xl font-bold text-purple-400 mb-4">
            ${pot.toFixed(2)}
          </div>
          <div className="text-white/70 text-sm">
            Current Bet: ${currentBet.toFixed(2)} | Active Players: {activePlayers.length}
          </div>
        </div>
      )}

      {!handActive ? (
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Coins className="w-5 h-5" />
            Ante/Blind Setup (Optional)
          </h2>
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="useAntes"
                checked={useAntes}
                onChange={(e) => setUseAntes(e.target.checked)}
                className="w-5 h-5 rounded bg-white/10 border-white/20"
              />
              <label htmlFor="useAntes" className="text-white">
                Collect antes/blinds from all players
              </label>
            </div>
            {useAntes && (
              <div>
                <label className="block text-sm text-white/70 mb-2">Ante Amount</label>
                <div className="flex items-center gap-2">
                  <span className="text-white/70">$</span>
                  <input
                    type="number"
                    value={blindAmount}
                    onChange={(e) => setBlindAmount(e.target.value)}
                    placeholder="Enter ante amount"
                    min="0"
                    step="0.01"
                    className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
                {blindAmount && parseFloat(blindAmount) > 0 && (
                  <p className="text-sm text-white/70 mt-2">
                    Starting pot: ${(parseFloat(blindAmount) * players.length).toFixed(2)}
                  </p>
                )}
              </div>
            )}
          </div>
          <button
            onClick={startHand}
            disabled={useAntes && (!blindAmount || parseFloat(blindAmount) <= 0)}
            className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Start New Hand
          </button>
        </div>
      ) : (
        <>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Player Actions</h2>
              <button
                onClick={newRound}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-medium text-sm flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                New Betting Round
              </button>
            </div>
            <div className="space-y-4">
              {players.map((player) => {
                const bet = playerBets.get(player.id);
                if (!bet) return null;

                const amountToCall = currentBet - bet.currentRoundBet;
                const canCall = amountToCall > 0 && amountToCall <= player.balance && !bet.isFolded;

                return (
                  <div
                    key={player.id}
                    className={`bg-white/10 rounded-lg p-4 border ${
                      bet.isFolded ? 'border-red-500/50 opacity-50' : 'border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-white">{player.name}</p>
                          {bet.isFolded && (
                            <span className="px-2 py-0.5 bg-red-600 text-white text-xs rounded">
                              FOLDED
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-white/70">
                          Balance: ${player.balance.toFixed(2)}
                        </p>
                        <p className="text-sm text-white/70">
                          Total Bet: ${bet.totalBet.toFixed(2)} | This Round: $
                          {bet.currentRoundBet.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {!bet.isFolded && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={actionAmount.get(player.id) || ''}
                            onChange={(e) =>
                              setActionAmount(
                                new Map(actionAmount.set(player.id, e.target.value))
                              )
                            }
                            placeholder="Amount"
                            min="0"
                            max={player.balance}
                            step="0.01"
                            className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
                          />
                          <button
                            onClick={() => {
                              const amount = parseFloat(
                                actionAmount.get(player.id) || '0'
                              );
                              handleBet(player.id, amount);
                            }}
                            disabled={
                              !actionAmount.get(player.id) ||
                              parseFloat(actionAmount.get(player.id) || '0') <= 0
                            }
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Bet/Raise
                          </button>
                        </div>
                        <div className="flex gap-2">
                          {canCall && (
                            <button
                              onClick={() => handleCall(player.id)}
                              className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors font-medium text-sm"
                            >
                              Call ${amountToCall.toFixed(2)}
                            </button>
                          )}
                          <button
                            onClick={() => handleFold(player.id)}
                            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium text-sm flex items-center justify-center gap-2"
                          >
                            <UserX className="w-4 h-4" />
                            Fold
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Select Winner(s)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              {players.map((player) => {
                const bet = playerBets.get(player.id);
                if (!bet || bet.isFolded) return null;

                const isSelected = selectedWinners.has(player.id);

                return (
                  <button
                    key={player.id}
                    onClick={() => toggleWinner(player.id)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'bg-purple-600 border-purple-400 text-white'
                        : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    }`}
                  >
                    <p className="font-medium">{player.name}</p>
                    {isSelected && (
                      <p className="text-sm mt-1">
                        Wins: ${(pot / selectedWinners.size).toFixed(2)}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-4">
              <button
                onClick={cancelHand}
                className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium"
              >
                Cancel Hand
              </button>
              <button
                onClick={finishHand}
                disabled={selectedWinners.size === 0}
                className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Trophy className="w-5 h-5" />
                Finish Hand
              </button>
            </div>
          </div>
        </>
      )}

      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-bold text-white mb-4">Current Balances</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((player) => (
            <div
              key={player.id}
              className="bg-white/10 rounded-lg p-4 border border-white/20"
            >
              <p className="font-medium text-white">{player.name}</p>
              <p className="text-2xl font-bold text-purple-400">
                ${player.balance.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <TransactionHistory />
    </div>
  );
}
