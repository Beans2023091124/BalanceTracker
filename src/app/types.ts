export interface Player {
  id: string;
  name: string;
  balance: number;
}

export interface BlackjackBet {
  playerId: string;
  amount: number;
  insuranceBet?: number;
}

export interface PokerAction {
  playerId: string;
  type: 'bet' | 'raise' | 'call' | 'fold' | 'check';
  amount: number;
  timestamp: number;
}

export interface PokerHand {
  pot: number;
  actions: PokerAction[];
  activePlayers: string[];
  foldedPlayers: string[];
}

export interface Transaction {
  id: string;
  playerId: string;
  playerName: string;
  type: 'blackjack_win' | 'blackjack_loss' | 'blackjack_push' | 'blackjack_blackjack' | 'blackjack_insurance_win' | 'blackjack_insurance_loss' | 'poker_win' | 'poker_loss' | 'balance_reset' | 'player_added';
  amount: number;
  timestamp: number;
  description: string;
}
