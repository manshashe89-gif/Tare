import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RefreshCw, PartyPopper } from 'lucide-react';
import { BingoCard, WinningPattern } from '../types';

interface WinModalProps {
  isOpen: boolean;
  winningCard: BingoCard | null;
  pattern: WinningPattern;
  onPlayAgain: () => void;
  onClose: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  isOpen,
  winningCard,
  pattern,
  onPlayAgain,
  onClose,
}) => {
  useEffect(() => {
    if (isOpen) {
      // Fire confetti burst
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
          });
        }, 250);
      } catch {
        // Fallback if confetti blocked
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 20 }}
          className="bg-slate-800 border-2 border-amber-400/80 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden"
        >
          {/* Top Banner Glow */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-indigo-500 to-amber-500" />

          <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-tr from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30 border-2 border-amber-300">
            <Trophy className="w-10 h-10 fill-slate-950" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-widest border border-amber-500/40 mb-2">
            <PartyPopper className="w-4 h-4" /> BINGO WINNER!
          </div>

          <h2 className="text-3xl font-black text-white tracking-tight mb-2">
            Congratulations!
          </h2>

          <p className="text-slate-300 text-sm mb-6">
            Winning Card: <strong className="text-amber-400">{winningCard?.title}</strong>
            <br />
            Pattern Completed: <span className="capitalize font-semibold text-indigo-300">{pattern}</span>
          </p>

          <div className="space-y-2">
            <button
              onClick={onPlayAgain}
              className="w-full py-3.5 px-6 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base rounded-2xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <RefreshCw className="w-5 h-5" />
              Play Next Game
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Close & View Board
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
