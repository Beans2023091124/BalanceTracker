import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Play, CheckCircle, XCircle, Minus, RotateCcw, Spade, Shield, Volume2, VolumeX } from 'lucide-react';
import { BlackjackBet } from '../types';
import { sounds } from '../utils/sounds';
import TransactionHistory from '../components/TransactionHistory';

type RoundResult = 'blackjack' | 'win' | 'loss' | 'push' | null;
type InsuranceResult = 'win' | 'loss' | null;

export default function Blackjack() {
  const { players, updatePlayerBalance, addTransaction } = useGame();
  const [roundActive, setRoundActive] = useState(false);
  const [bets, setBets] = useState<BlackjackBet[]>([]);
  const [results, setResults] = useState<Map<string, RoundResult>>(new Map());
  const [insuranceResults, setInsuranceResults] = useState<Map<string, InsuranceResult>>(new Map());
  const [betInputs, setBetInputs] = useState<Map<string, string>>(new Map());
  const [insuranceInputs, setInsuranceInputs] = useState<Map<string, string>>(new Map());
  const [dealerHasAce, setDealerHasAce] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleBetChange = (playerId: string, value: string) => {
    setBetInputs(new Map(betInputs.set(playerId, value)));
  };

  const handleInsuranceChange = (playerId: string, value: string) => {
    setInsuranceInputs(new Map(insuranceInputs.set(playerId, value)));
  };

  const startRound = () => {
    const newBets: BlackjackBet[] = [];
    players.forEach((player) => {
      const betAmount = parseFloat(betInputs.get(player.id) || '0');
      const insuranceAmount = parseFloat(insuranceInputs.get(player.id) || '0');
      if (betAmount > 0 && betAmount <= player.balance) {
        newBets.push({
          playerId: player.id,
          amount: betAmount,
          insuranceBet: insuranceAmount > 0 ? insuranceAmount : undefined
        });
      }
    });

    if (newBets.length > 0) {
      setBets(newBets);
      setRoundActive(true);
      setResults(new Map());
      setInsuranceResults(new Map());
      if (soundEnabled) sounds.chips();
    }
  };

  const setPlayerResult = (playerId: string, result: RoundResult) => {
    setResults(new Map(results.set(playerId, result)));
    if (soundEnabled) {
      if (result === 'blackjack') sounds.blackjack();
      else if (result === 'win') sounds.win();
      else if (result === 'loss') sounds.loss();
      else if (result === 'push') sounds.push();
    }
  };

  const setPlayerInsuranceResult = (playerId: string, result: InsuranceResult) => {
    setInsuranceResults(new Map(insuranceResults.set(playerId, result)));
    if (soundEnabled) {
      if (result === 'win') sounds.win();
      else if (result === 'loss') sounds.loss();
    }
  };

  const finishRound = () => {
    bets.forEach((bet) => {
      const result = results.get(bet.playerId);
      const insuranceResult = insuranceResults.get(bet.playerId);
      const player = players.find((p) => p.id === bet.playerId);
      if (!player) return;

      let newBalance = player.balance;
      let changeAmount = 0;

      // Main bet result
      if (result === 'blackjack') {
        changeAmount = bet.amount * 1.5;
        newBalance += changeAmount;
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'blackjack_blackjack',
          amount: changeAmount,
          description: `Blackjack! Won $${changeAmount.toFixed(2)} (bet: $${bet.amount.toFixed(2)})`,
        });
      } else if (result === 'win') {
        changeAmount = bet.amount;
        newBalance += changeAmount;
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'blackjack_win',
          amount: changeAmount,
          description: `Won $${changeAmount.toFixed(2)} (bet: $${bet.amount.toFixed(2)})`,
        });
      } else if (result === 'loss') {
        changeAmount = -bet.amount;
        newBalance -= bet.amount;
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'blackjack_loss',
          amount: changeAmount,
          description: `Lost $${bet.amount.toFixed(2)}`,
        });
      } else if (result === 'push') {
        addTransaction({
          playerId: player.id,
          playerName: player.name,
          type: 'blackjack_push',
          amount: 0,
          description: `Push (bet: $${bet.amount.toFixed(2)})`,
        });
      }

      // Insurance bet result
      if (bet.insuranceBet && bet.insuranceBet > 0) {
        if (insuranceResult === 'win') {
          const insuranceWin = bet.insuranceBet * 2;
          newBalance += insuranceWin;
          addTransaction({
            playerId: player.id,
            playerName: player.name,
            type: 'blackjack_insurance_win',
            amount: insuranceWin,
            description: `Insurance won $${insuranceWin.toFixed(2)} (bet: $${bet.insuranceBet.toFixed(2)})`,
          });
        } else if (insuranceResult === 'loss') {
          newBalance -= bet.insuranceBet;
          addTransaction({
            playerId: player.id,
            playerName: player.name,
            type: 'blackjack_insurance_loss',
            amount: -bet.insuranceBet,
            description: `Insurance lost $${bet.insuranceBet.toFixed(2)}`,
          });
        }
      }

      updatePlayerBalance(bet.playerId, newBalance);
    });

    setBets([]);
    setRoundActive(false);
    setResults(new Map());
    setInsuranceResults(new Map());
    setBetInputs(new Map());
    setInsuranceInputs(new Map());
    setDealerHasAce(false);
  };

  const cancelRound = () => {
    setBets([]);
    setRoundActive(false);
    setResults(new Map());
    setInsuranceResults(new Map());
    setDealerHasAce(false);
  };

  const allResultsSet = bets.every((bet) => {
    const hasMainResult = results.get(bet.playerId) !== null && results.get(bet.playerId) !== undefined;
    if (!bet.insuranceBet || bet.insuranceBet <= 0) return hasMainResult;
    const hasInsuranceResult = insuranceResults.get(bet.playerId) !== null && insuranceResults.get(bet.playerId) !== undefined;
    return hasMainResult && hasInsuranceResult;
  });

  if (players.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 text-center">
        <Spade className="w-16 h-16 text-white/50 mx-auto mb-4" />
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
            <Spade className="w-8 h-8" />
            Blackjack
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
          {roundActive
            ? 'Round in progress - mark each player\'s result'
            : 'Enter bets for each player and start the round'}
        </p>
      </div>

      {!roundActive ? (
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4">Place Bets</h2>
          <div className="space-y-4">
            {players.map((player) => (
              <div
                key={player.id}
                className="bg-white/10 rounded-lg p-4 border border-white/20"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <p className="font-medium text-white">{player.name}</p>
                    <p className="text-sm text-white/70">Balance: ${player.balance.toFixed(2)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-white/70 mb-2">Main Bet</label>
                    <div className="flex items-center gap-2">
                      <span className="text-white/70">$</span>
                      <input
                        type="number"
                        value={betInputs.get(player.id) || ''}
                        onChange={(e) => handleBetChange(player.id, e.target.value)}
                        placeholder="Bet amount"
                        min="0"
                        max={player.balance}
                        step="0.01"
                        className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-white/70 mb-2 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Insurance (Optional)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-white/70">$</span>
                      <input
                        type="number"
                        value={insuranceInputs.get(player.id) || ''}
                        onChange={(e) => handleInsuranceChange(player.id, e.target.value)}
                        placeholder="Insurance bet"
                        min="0"
                        max={player.balance}
                        step="0.01"
                        className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={startRound}
            disabled={Array.from(betInputs.values()).every((v) => !v || parseFloat(v) <= 0)}
            className="w-full mt-6 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Start Round
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-4">Round Results</h2>
            <div className="space-y-4">
              {bets.map((bet) => {
                const player = players.find((p) => p.id === bet.playerId);
                if (!player) return null;
                const result = results.get(bet.playerId);
                const insuranceResult = insuranceResults.get(bet.playerId);

                return (
                  <div
                    key={bet.playerId}
                    className="bg-white/10 rounded-lg p-4 border border-white/20"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-white">{player.name}</p>
                        <p className="text-sm text-white/70">
                          Main Bet: ${bet.amount.toFixed(2)}
                          {bet.insuranceBet && bet.insuranceBet > 0 && (
                            <> | Insurance: ${bet.insuranceBet.toFixed(2)}</>
                          )}
                        </p>
                      </div>
                      {result && (
                        <div className="text-right">
                          {result === 'blackjack' && (
                            <p className="text-purple-400 font-bold">
                              +${(bet.amount * 1.5).toFixed(2)} (BJ!)
                            </p>
                          )}
                          {result === 'win' && (
                            <p className="text-green-400 font-bold">
                              +${bet.amount.toFixed(2)}
                            </p>
                          )}
                          {result === 'loss' && (
                            <p className="text-red-400 font-bold">
                              -${bet.amount.toFixed(2)}
                            </p>
                          )}
                          {result === 'push' && (
                            <p className="text-yellow-400 font-bold">Push</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-white/70 mb-2">Main Hand Result:</p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setPlayerResult(bet.playerId, 'blackjack')}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                              result === 'blackjack'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                            }`}
                          >
                            <Spade className="w-4 h-4" />
                            Blackjack
                          </button>
                          <button
                            onClick={() => setPlayerResult(bet.playerId, 'win')}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                              result === 'win'
                                ? 'bg-green-600 text-white'
                                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                            }`}
                          >
                            <CheckCircle className="w-4 h-4" />
                            Win
                          </button>
                          <button
                            onClick={() => setPlayerResult(bet.playerId, 'loss')}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                              result === 'loss'
                                ? 'bg-red-600 text-white'
                                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                            }`}
                          >
                            <XCircle className="w-4 h-4" />
                            Loss
                          </button>
                          <button
                            onClick={() => setPlayerResult(bet.playerId, 'push')}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                              result === 'push'
                                ? 'bg-yellow-600 text-white'
                                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                            }`}
                          >
                            <Minus className="w-4 h-4" />
                            Push
                          </button>
                        </div>
                      </div>

                      {bet.insuranceBet && bet.insuranceBet > 0 && (
                        <div>
                          <p className="text-sm text-white/70 mb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            Insurance Result:
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setPlayerInsuranceResult(bet.playerId, 'win')}
                              className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                                insuranceResult === 'win'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                              }`}
                            >
                              <CheckCircle className="w-4 h-4" />
                              Win (+${(bet.insuranceBet * 2).toFixed(2)})
                            </button>
                            <button
                              onClick={() => setPlayerInsuranceResult(bet.playerId, 'loss')}
                              className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                                insuranceResult === 'loss'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                              }`}
                            >
                              <XCircle className="w-4 h-4" />
                              Loss (-${bet.insuranceBet.toFixed(2)})
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={cancelRound}
              className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Cancel Round
            </button>
            <button
              onClick={finishRound}
              disabled={!allResultsSet}
              className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              Finish Round
            </button>
          </div>
        </div>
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
