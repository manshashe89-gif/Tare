import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ActivityScreen, User } from '../types';
import { Play, Wallet, User as UserIcon, History, LogOut, Gift, Flame, Sparkles, Clock, Bot, Zap, Brain, ShieldCheck } from 'lucide-react';
import { SmartAIAssistantModal } from './SmartAIAssistantModal';

interface MainActivityViewProps {
  user: User;
  balance: number;
  dailyBonusAvailable: boolean;
  dailyBonusStreak: number;
  nextBonusTimeRemainingMs: number;
  onOpenDailyBonus: () => void;
  onNavigate: (screen: ActivityScreen) => void;
  onSignOut: () => void;
}

export const MainActivityView: React.FC<MainActivityViewProps> = ({
  user,
  balance,
  dailyBonusAvailable,
  dailyBonusStreak,
  nextBonusTimeRemainingMs,
  onOpenDailyBonus,
  onNavigate,
  onSignOut,
}) => {
  const [isSmartAssistantOpen, setIsSmartAssistantOpen] = useState(false);

  // Format countdown string
  const formatTime = (ms: number) => {
    if (ms <= 0) return '00:00:00';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60));

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative pb-20">
      {/* Background Dot Pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Top Header */}
      <header className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-6 py-4 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-900 font-black text-xl flex items-center justify-center shadow-lg shadow-yellow-400/20">
              B
            </div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight text-white leading-none">
                ሻሸመኔ ጌም
              </h1>
              <span className="text-[10px] tracking-wider uppercase font-bold text-slate-400">
                Main Activity &bull; Smart AI Enabled
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSmartAssistantOpen(true)}
              className="bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-indigo-300 cursor-pointer transition-colors"
            >
              <Bot className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-black uppercase tracking-wider hidden sm:inline">
                ስማርት ረዳት
              </span>
            </button>

            <button
              onClick={onOpenDailyBonus}
              className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 px-3 py-1.5 rounded-lg flex items-center gap-2 text-amber-300 cursor-pointer transition-colors"
            >
              <Gift className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-wider hidden sm:inline">
                {dailyBonusAvailable ? 'Bonus Ready!' : 'Daily Bonus'}
              </span>
            </button>

            <div className="bg-slate-800 border border-slate-700/80 px-3.5 py-1.5 rounded-lg text-right">
              <span className="block text-[9px] uppercase font-bold text-slate-400 tracking-wider">Balance</span>
              <span className="text-sm font-black text-emerald-400">${balance.toFixed(2)}</span>
            </div>

            <button
              onClick={onSignOut}
              className="p-2 bg-slate-800 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Container matching activity_main.xml */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col justify-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/90 border border-slate-700/80 p-6 sm:p-8 rounded-2xl shadow-2xl backdrop-blur-sm"
        >
          {/* Activity Header */}
          <div className="mb-6 border-b border-slate-700/70 pb-5 flex items-center justify-between">
            <div>
              <span className="text-yellow-400 text-[10px] font-black uppercase tracking-[0.25em] block mb-1">
                Welcome Player
              </span>
              <h2 className="text-3xl font-black uppercase tracking-tight text-white">
                ሻሸመኔ ጌም
              </h2>
            </div>
            <div className="w-12 h-12 rounded-full bg-slate-700/60 border border-slate-600 flex items-center justify-center text-yellow-400 font-bold text-lg">
              {user.email.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Smart AI Feature Card */}
          <div
            onClick={() => setIsSmartAssistantOpen(true)}
            className="mb-4 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-indigo-950/90 border-2 border-indigo-500/50 hover:border-amber-400/80 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all shadow-lg shadow-indigo-500/10 group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md group-hover:scale-105 transition-transform">
                <Bot className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    የሻሸመኔ ስማርት AI ረዳት
                  </span>
                </div>
                <h3 className="text-sm font-black text-white tracking-tight uppercase">
                  እድለኛ ቁጥሮች፣ የጨዋታ ስትራቴጂና AI ምክር
                </h3>
              </div>
            </div>

            <span className="px-3 py-1.5 bg-indigo-600 group-hover:bg-amber-400 group-hover:text-slate-950 text-white font-black text-xs uppercase tracking-wider rounded-lg shadow transition-all shrink-0 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              ክፈት
            </span>
          </div>

          {/* Daily Login Bonus Feature Banner */}
          <div className="mb-6">
            {dailyBonusAvailable ? (
              <motion.div
                initial={{ scale: 0.98 }}
                animate={{ scale: [0.98, 1.01, 0.98] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                onClick={onOpenDailyBonus}
                className="bg-gradient-to-r from-amber-500/20 via-yellow-400/20 to-amber-500/20 border-2 border-yellow-400/80 hover:border-yellow-300 p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all shadow-lg shadow-yellow-400/10 group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md group-hover:scale-110 transition-transform">
                    <Gift className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-yellow-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Daily Reward Ready
                      </span>
                      {dailyBonusStreak > 0 && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                          {dailyBonusStreak} Day Streak
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-black text-white tracking-tight uppercase">
                      Claim Your Daily Credits!
                    </h3>
                  </div>
                </div>

                <span className="px-3 py-1.5 bg-yellow-400 group-hover:bg-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg shadow transition-colors shrink-0">
                  Claim
                </span>
              </motion.div>
            ) : (
              <div
                onClick={onOpenDailyBonus}
                className="bg-slate-900/80 border border-slate-700/80 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:border-slate-600 transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center font-bold">
                    <Gift className="w-5 h-5 text-amber-400/80" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Daily Bonus Status
                      </span>
                      {dailyBonusStreak > 0 && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                          Day {dailyBonusStreak} Active
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-yellow-400" />
                      Next Reward in {formatTime(nextBonusTimeRemainingMs)}
                    </div>
                  </div>
                </div>

                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider underline hover:text-white">
                  View Streak
                </span>
              </div>
            )}
          </div>

          {/* Navigation Buttons (activity_main.xml layout) */}
          <div className="space-y-4">
            <button
              id="playBtn"
              onClick={() => onNavigate('game')}
              className="w-full py-4 px-6 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-sm tracking-[0.2em] uppercase rounded-xl transition-all shadow-lg shadow-yellow-400/20 flex items-center justify-between cursor-pointer group"
            >
              <span className="flex items-center gap-3">
                <Play className="w-5 h-5 fill-slate-900 group-hover:scale-110 transition-transform" />
                Play Bingo
              </span>
              <span className="text-xs font-black bg-slate-900/10 px-2.5 py-1 rounded">
                GAME
              </span>
            </button>

            <button
              id="walletBtn"
              onClick={() => onNavigate('wallet')}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-950 border border-slate-700 text-white font-black text-sm tracking-[0.2em] uppercase rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:border-emerald-500/50"
            >
              <span className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                Wallet
              </span>
              <span className="text-xs font-bold text-emerald-400">
                ${balance.toFixed(2)}
              </span>
            </button>

            <button
              id="profileBtn"
              onClick={() => onNavigate('profile')}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-950 border border-slate-700 text-white font-black text-sm tracking-[0.2em] uppercase rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:border-sky-500/50"
            >
              <span className="flex items-center gap-3">
                <UserIcon className="w-5 h-5 text-sky-400 group-hover:scale-110 transition-transform" />
                Profile
              </span>
              <span className="text-xs font-bold text-slate-400">
                ACCOUNT
              </span>
            </button>

            <button
              id="historyBtn"
              onClick={() => onNavigate('history')}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-950 border border-slate-700 text-white font-black text-sm tracking-[0.2em] uppercase rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:border-indigo-500/50"
            >
              <span className="flex items-center gap-3">
                <History className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                History
              </span>
              <span className="text-xs font-bold text-slate-400">
                LOGS
              </span>
            </button>

            <button
              id="adminBtn"
              onClick={() => onNavigate('admin')}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-yellow-400/80 text-white font-black text-sm tracking-[0.2em] uppercase rounded-xl transition-all flex items-center justify-between cursor-pointer group"
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />
                Admin Panel
              </span>
              <span className="text-xs font-bold text-yellow-400">
                ADMIN
              </span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 border-t border-slate-800 text-[10px] uppercase tracking-widest font-bold text-slate-500">
        com.example.bingoapp &bull; Android App Structure
      </footer>

      {/* Smart AI Assistant Modal */}
      <SmartAIAssistantModal
        isOpen={isSmartAssistantOpen}
        onClose={() => setIsSmartAssistantOpen(false)}
        cardsCount={1}
      />
    </div>
  );
};

