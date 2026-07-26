import React from 'react';
import { motion } from 'motion/react';
import { BingoCard, DauberStyle, BingoColumn } from '../types';
import { Award, Star, Heart, Check, Flame, Sparkles } from 'lucide-react';
import { analyzeCardSmartStats } from '../utils/smartBingoAnalyzer';

interface BingoCardViewProps {
  card: BingoCard;
  calledNumbersSet: Set<number>;
  dauberStyle: DauberStyle;
  winningCellsSet?: Set<string>; // 'row-col' strings
  onCellClick: (cardId: string, row: number, col: number) => void;
  onClaimBingo: (card: BingoCard) => void;
}

const COLUMN_COLORS: Record<BingoColumn, { bg: string; text: string; border: string }> = {
  B: { bg: 'bg-blue-600', text: 'text-blue-100', border: 'border-blue-400' },
  I: { bg: 'bg-purple-600', text: 'text-purple-100', border: 'border-purple-400' },
  N: { bg: 'bg-emerald-600', text: 'text-emerald-100', border: 'border-emerald-400' },
  G: { bg: 'bg-amber-600', text: 'text-amber-100', border: 'border-amber-400' },
  O: { bg: 'bg-rose-600', text: 'text-rose-100', border: 'border-rose-400' },
};

export const BingoCardView: React.FC<BingoCardViewProps> = ({
  card,
  calledNumbersSet,
  dauberStyle,
  winningCellsSet,
  onCellClick,
  onClaimBingo,
}) => {
  const smartStats = analyzeCardSmartStats(card, 'anyLine');

  const getDauberBadge = () => {
    switch (dauberStyle) {
      case 'star':
        return <Star className="w-5 h-5 text-amber-300 fill-amber-300" />;
      case 'heart':
        return <Heart className="w-5 h-5 text-rose-300 fill-rose-300" />;
      case 'gold':
        return <Award className="w-5 h-5 text-yellow-300 fill-yellow-300" />;
      default:
        return <Check className="w-5 h-5 text-white stroke-[3]" />;
    }
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/90 rounded-2xl p-4 shadow-xl flex flex-col items-center relative overflow-hidden">
      {/* Smart Intelligence Badge Banner */}
      <div className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2 mb-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {card.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-400">
            {smartStats.completionPercentage}%
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
              smartStats.minMissingToBingo === 0
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse'
                : smartStats.isHot
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {smartStats.isHot && <Flame className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />}
            {smartStats.statusText}
          </span>
        </div>
      </div>

      {/* Bingo B-I-N-G-O Headers */}
      <div className="grid grid-cols-5 gap-1.5 w-full mb-1.5 text-center">
        {(['B', 'I', 'N', 'G', 'O'] as BingoColumn[]).map((col) => (
          <div
            key={col}
            className={`${COLUMN_COLORS[col].bg} ${COLUMN_COLORS[col].text} font-black text-lg sm:text-xl py-1.5 rounded-lg shadow-sm tracking-wider uppercase border-b-2 border-black/20`}
          >
            {col}
          </div>
        ))}
      </div>

      {/* 5x5 Grid */}
      <div className="grid grid-cols-5 gap-1.5 w-full aspect-square max-w-[360px]">
        {card.grid.map((row, rIdx) =>
          row.map((cell, cIdx) => {
            const isFree = cell.number === 'FREE';
            const numVal = cell.number;
            const isCalled = !isFree && typeof numVal === 'number' && calledNumbersSet.has(numVal);
            const isWinningCell = winningCellsSet?.has(`${rIdx}-${cIdx}`);

            return (
              <button
                key={cell.id}
                type="button"
                onClick={() => onCellClick(card.id, rIdx, cIdx)}
                className={`relative flex items-center justify-center font-bold text-base sm:text-lg rounded-xl transition-all cursor-pointer border select-none ${
                  isWinningCell
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/40 ring-2 ring-amber-300 animate-pulse'
                    : cell.daubed
                    ? 'bg-indigo-600/90 text-white border-indigo-400 shadow-md'
                    : isCalled
                    ? 'bg-indigo-950/80 text-amber-300 border-amber-500/60 hover:bg-indigo-900/90 ring-1 ring-amber-500/40'
                    : 'bg-slate-900/90 text-slate-200 border-slate-700/80 hover:bg-slate-750'
                }`}
              >
                {/* Cell Number Display */}
                {isFree ? (
                  <span className="text-[11px] sm:text-xs font-black text-amber-400 tracking-wider">
                    FREE
                  </span>
                ) : (
                  <span>{cell.number}</span>
                )}

                {/* Called Number Glow Indicator if not yet daubed */}
                {isCalled && !cell.daubed && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}

                {/* Daub Mark Overlay */}
                {cell.daubed && !isFree && (
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className="absolute inset-0 rounded-xl bg-amber-500/40 backdrop-blur-[1px] border-2 border-amber-400 flex items-center justify-center shadow-inner"
                  >
                    {getDauberBadge()}
                  </motion.div>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Claim BINGO Button */}
      <button
        type="button"
        onClick={() => onClaimBingo(card)}
        className="w-full mt-4 py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-lg rounded-xl shadow-lg shadow-amber-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
      >
        <Award className="w-5 h-5 fill-slate-950" />
        BINGO!
      </button>
    </div>
  );
};
