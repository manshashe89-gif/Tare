import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Flame, CheckCircle2, Clock, Sparkles, X, Coins, Trophy } from 'lucide-react';

interface DailyBonusModalProps {
  isOpen: boolean;
  streakDays: number;
  lastClaimTimestamp: number | null;
  onClaim: (amount: number, nextStreak: number) => void;
  onClose: () => void;
}

export const DAILY_BONUS_SCHEDULE = [
  { day: 1, amount: 100, label: 'Day 1' },
  { day: 2, amount: 150, label: 'Day 2' },
  { day: 3, amount: 200, label: 'Day 3' },
  { day: 4, amount: 250, label: 'Day 4' },
  { day: 5, amount: 300, label: 'Day 5' },
  { day: 6, amount: 400, label: 'Day 6' },
  { day: 7, amount: 500, label: 'Day 7 Jackpot', isJackpot: true },
];

export const DAILY_BONUS_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const DailyBonusModal: React.FC<DailyBonusModalProps> = ({
  isOpen,
  streakDays,
  lastClaimTimestamp,
  onClaim,
  onClose,
}) => {
  const [timeRemainingMs, setTimeRemainingMs] = useState<number>(0);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);

  // Check if 24 hours have passed since last claim
  const canClaim =
    !lastClaimTimestamp || Date.now() - lastClaimTimestamp >= DAILY_BONUS_INTERVAL_MS;

  // Determine current reward tier
  // If streak was broken (> 48 hrs since last claim), streak resets to 1
  let currentStreakTier = streakDays || 1;
  if (lastClaimTimestamp && Date.now() - lastClaimTimestamp > 48 * 60 * 60 * 1000) {
    currentStreakTier = 1;
  } else if (!canClaim) {
    // If already claimed, current active tier is streakDays
    currentStreakTier = Math.min(streakDays, 7);
  } else if (lastClaimTimestamp) {
    // Next claim advances streak
    currentStreakTier = (streakDays % 7) + 1;
  }

  const currentReward =
    DAILY_BONUS_SCHEDULE.find((s) => s.day === currentStreakTier) || DAILY_BONUS_SCHEDULE[0];

  // Countdown timer effect
  useEffect(() => {
    if (!lastClaimTimestamp) {
      setTimeRemainingMs(0);
      return;
    }

    const updateRemaining = () => {
      const elapsed = Date.now() - lastClaimTimestamp;
      const remaining = Math.max(0, DAILY_BONUS_INTERVAL_MS - elapsed);
      setTimeRemainingMs(remaining);
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [lastClaimTimestamp]);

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

  const handleClaimClick = () => {
    if (!canClaim || isClaiming) return;

    setIsClaiming(true);
    setTimeout(() => {
      setIsClaiming(false);
      onClaim(currentReward.amount, currentStreakTier);
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-slate-900 border-2 border-yellow-400/40 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(250,204,21,0.2)] relative overflow-hidden text-white"
        >
          {/* Background Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-400/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shadow-xl shadow-yellow-400/20 mb-3 border-2 border-white/20">
              <Gift className="w-8 h-8" />
            </div>

            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {currentStreakTier}-Day Streak Active
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Daily Login Bonus
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Log in every 24 hours to claim bonus credits & unlock mega rewards!
            </p>
          </div>

          {/* 7-Day Streak Rewards Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
            {DAILY_BONUS_SCHEDULE.map((item) => {
              const isCurrent = canClaim && item.day === currentStreakTier;
              const isClaimed =
                !canClaim &&
                item.day <= currentStreakTier &&
                item.day > currentStreakTier - (streakDays || 1);

              return (
                <div
                  key={item.day}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-between transition-all ${
                    isCurrent
                      ? 'bg-yellow-400 text-slate-950 border-white shadow-lg shadow-yellow-400/30 scale-105 font-black ring-2 ring-yellow-300'
                      : isClaimed
                      ? 'bg-slate-800/90 border-emerald-500/50 text-slate-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-500'
                  } ${item.isJackpot && !isCurrent ? 'border-amber-500/50' : ''}`}
                >
                  <span className="text-[9px] font-black uppercase tracking-wider block mb-1">
                    Day {item.day}
                  </span>

                  <div className="my-1">
                    {isClaimed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : item.isJackpot ? (
                      <Trophy
                        className={`w-5 h-5 ${
                          isCurrent ? 'text-slate-950' : 'text-amber-400'
                        }`}
                      />
                    ) : (
                      <Coins
                        className={`w-4 h-4 ${
                          isCurrent ? 'text-slate-950' : 'text-yellow-400'
                        }`}
                      />
                    )}
                  </div>

                  <span
                    className={`text-[11px] font-black tracking-tighter ${
                      isCurrent ? 'text-slate-950' : isClaimed ? 'text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    +${item.amount}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Claim Box or Timer */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 text-center mb-6">
            {canClaim ? (
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
                  Reward Ready to Collect
                </div>
                <div className="text-3xl font-black text-yellow-400 tracking-tight flex items-center justify-center gap-2">
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
                  +${currentReward.amount} CREDITS
                </div>
              </div>
            ) : (
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-yellow-400" />
                  Next Bonus Available In
                </div>
                <div className="text-3xl font-black font-mono text-white tracking-wider">
                  {formatTime(timeRemainingMs)}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Come back after 24 hours to continue your streak!
                </p>
              </div>
            )}
          </div>

          {/* Claim Action Button */}
          {canClaim ? (
            <button
              onClick={handleClaimClick}
              disabled={isClaiming}
              className="w-full py-4 bg-yellow-400 hover:bg-yellow-300 active:scale-[0.98] text-slate-950 font-black text-sm tracking-[0.2em] uppercase rounded-xl shadow-[0_10px_25px_-5px_rgba(250,204,21,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isClaiming ? (
                <span className="inline-block w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Gift className="w-5 h-5" />
                  Claim ${currentReward.amount} Daily Bonus
                </>
              )}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs tracking-widest uppercase rounded-xl transition-all cursor-pointer"
            >
              Close & Return to Game
            </button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
