export interface User {
  uid: string;
  name?: string;
  email: string;
  displayName?: string;
  balance?: number;
  phone?: string;
  image?: string;
  role?: 'user' | 'admin';
  fcmToken?: string;
  createdAt: string;
}

export interface UserEntity {
  uid: string;
  name: string;
  email: string;
  balance: number;
}

export function isAdmin(user: User | null | undefined): boolean {
  return user?.role === 'admin';
}

export interface WithdrawRequest {
  id: string;
  uid: string;
  amount: number;
  accountName: string;
  accountNumber: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: number;
}

export interface Transaction {
  id: string;
  uid: string;
  type: string;
  amount: number;
  status: string;
  date: number;
}

export interface Ticket {
  id: string;
  uid: string;
  numbers: number[];
  marked: number[];
  status: string;
}

export const Constants = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  TICKETS: 'tickets',
  GAMES: 'games',
  DEPOSIT: 'deposit_requests',
  WITHDRAW: 'withdraw_requests',
} as const;

export type ActivityScreen =
  | 'splash'
  | 'main'
  | 'game'
  | 'wallet'
  | 'profile'
  | 'edit_profile'
  | 'history'
  | 'admin';

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'win_prize' | 'game_fee';
  amount: number;
  balanceAfter: number;
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  detail: string;
  type: 'game' | 'wallet';
  timestamp: string;
}

export interface DailyBonusState {
  lastClaimTimestamp: number | null; // epoch ms
  streakDays: number; // 1-7
  autoClaimShown: boolean;
}

export type BingoColumn = 'B' | 'I' | 'N' | 'G' | 'O';

export interface BingoCell {
  id: string;
  number: number | 'FREE';
  column: BingoColumn;
  row: number; // 0 to 4
  col: number; // 0 to 4
  daubed: boolean;
}

export interface BingoCard {
  id: string;
  title: string;
  grid: BingoCell[][]; // 5x5 grid
}

export interface CalledNumber {
  number: number;
  column: BingoColumn;
  timestamp: number;
}

export type WinningPattern = 'anyLine' | 'horizontal' | 'vertical' | 'diagonal' | 'fourCorners' | 'postageStamp' | 'blackout';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'won' | 'ended';

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  totalDaubs: number;
}

export type DauberStyle = 'classic' | 'star' | 'heart' | 'neon' | 'gold';
