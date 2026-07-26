import React from 'react';
import { User, GameStats } from '../types';
import { LogOut, Trophy, Settings, RefreshCw, Volume2, VolumeX, Sparkles } from 'lucide-react';

interface HeaderProps {
  user: User;
  stats: GameStats;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onNewGame: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  stats,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onNewGame,
  onSignOut,
}) => {
  return (
    <header className="bg-slate-800/90 border-b border-slate-700/80 sticky top-0 z-30 backdrop-blur-md px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* App Title / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 text-white font-black text-xl flex items-center justify-center shadow-md border border-white/20">
            B
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none flex items-center gap-1.5">
              ሻሸመኔ ጌም
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Logged in as <span className="text-amber-400 font-medium">{user.email}</span>
            </p>
          </div>
        </div>

        {/* Stats Pill */}
        <div className="hidden sm:flex items-center gap-4 bg-slate-900/80 px-4 py-1.5 rounded-xl border border-slate-700/60 text-xs">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Trophy className="w-4 h-4" />
            <span className="font-bold">{stats.wins} Wins</span>
          </div>
          <div className="text-slate-600">|</div>
          <div className="text-slate-300">
            <span>Played: {stats.gamesPlayed}</span>
          </div>
          <div className="text-slate-600">|</div>
          <div className="text-indigo-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Daubs: {stats.totalDaubs}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute Caller Voice' : 'Unmute Caller Voice'}
            className="p-2 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-600 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          <button
            onClick={onOpenSettings}
            title="Game Settings"
            className="p-2 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-600 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
          >
            <Settings className="w-4 h-4 text-indigo-400" />
            <span className="hidden md:inline">Settings</span>
          </button>

          <button
            onClick={onNewGame}
            title="Start New Game"
            className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all shadow-md shadow-amber-500/20 cursor-pointer flex items-center gap-1.5 text-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>New Game</span>
          </button>

          <button
            onClick={onSignOut}
            title="Sign Out"
            className="p-2 bg-slate-700/60 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 rounded-xl border border-slate-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
