import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Player, Transaction } from '../types';

interface GameContextType {
  players: Player[];
  transactions: Transaction[];
  addPlayer: (name: string, startingBalance: number) => void;
  removePlayer: (id: string) => void;
  updatePlayerBalance: (id: string, newBalance: number) => void;
  resetAllBalances: (balance: number) => void;
  clearAllPlayers: () => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => void;
  clearTransactions: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem('cardGamePlayers');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('cardGameTransactions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cardGamePlayers', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('cardGameTransactions', JSON.stringify(transactions));
  }, [transactions]);

  const addPlayer = (name: string, startingBalance: number) => {
    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name,
      balance: startingBalance,
    };
    setPlayers((prev) => [...prev, newPlayer]);

    addTransaction({
      playerId: newPlayer.id,
      playerName: name,
      type: 'player_added',
      amount: startingBalance,
      description: `${name} joined with $${startingBalance.toFixed(2)}`,
    });
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePlayerBalance = (id: string, newBalance: number) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, balance: newBalance } : p))
    );
  };

  const resetAllBalances = (balance: number) => {
    setPlayers((prev) => prev.map((p) => ({ ...p, balance })));

    players.forEach((player) => {
      addTransaction({
        playerId: player.id,
        playerName: player.name,
        type: 'balance_reset',
        amount: balance,
        description: `Balance reset to $${balance.toFixed(2)}`,
      });
    });
  };

  const clearAllPlayers = () => {
    setPlayers([]);
  };

  const addTransaction = (transaction: Omit<Transaction, 'id' | 'timestamp'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const clearTransactions = () => {
    setTransactions([]);
  };

  return (
    <GameContext.Provider
      value={{
        players,
        transactions,
        addPlayer,
        removePlayer,
        updatePlayerBalance,
        resetAllBalances,
        clearAllPlayers,
        addTransaction,
        clearTransactions,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
