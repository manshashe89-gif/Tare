import React from 'react';
import { motion } from 'motion/react';
import { X, Check, Settings2, Sparkles } from 'lucide-react';
import { WinningPattern, DauberStyle } from '../types';

interface GameSettingsModalProps {
  isOpen: boolean;
  winningPattern: WinningPattern;
  cardCount: number;
  dauberStyle: DauberStyle;
  autoDaub: boolean;
  onClose: () => void;
  onUpdatePattern: (pattern: WinningPattern) => void;
  onUpdateCardCount: (count: number) => void;
  onUpdateDauberStyle: (style: DauberStyle) => void;
  onToggleAutoDaub: (enabled: boolean) => void;
}

export const GameSettingsModal: React.FC<GameSettingsModalProps> = ({
  isOpen,
  winningPattern,
  cardCount,
  dauberStyle,
  autoDaub,
  onClose,
  onUpdatePattern,
  onUpdateCardCount,
  onUpdateDauberStyle,
  onToggleAutoDaub,
}) => {
  if (!isOpen) return null;

  const patterns: { id: WinningPattern; label: string; desc: string }[] = [
    { id: 'anyLine', label: 'Any Line', desc: '1 Line (Horizontal, Vertical, Diagonal)' },
    { id: 'fourCorners', label: 'Four Corners', desc: '4 Corner Cells marked' },
    { id: 'postageStamp', label: 'Postage Stamp', desc: 'Top-Right 2x2 Box' },
    { id: 'blackout', label: 'Blackout', desc: 'Complete Card Cover (All 25 Cells)' },
  ];

  const dauberStyles: { id: DauberStyle; label: string }[] = [
    { id: 'classic', label: 'Classic Check' },
    { id: 'star', label: 'Star Stamp' },
    { id: 'heart', label: 'Heart Stamp' },
    { id: 'gold', label: 'Gold Trophy' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-800 border border-slate-700/80 rounded-3xl p-6 max-w-lg w-full text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto scrollbar-thin"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Game Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 pt-4">
          {/* 1. Winning Pattern Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Required Winning Pattern
            </label>
            <div className="grid grid-cols-2 gap-2">
              {patterns.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdatePattern(p.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    winningPattern === p.id
                      ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{p.label}</span>
                    {winningPattern === p.id && <Check className="w-4 h-4 text-indigo-400" />}
                  </div>
                  <span className="block text-[11px] text-slate-400 mt-1">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Number of Cards */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Number of Cards
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onUpdateCardCount(count)}
                  className={`py-2.5 px-4 rounded-xl border font-bold text-sm transition-all cursor-pointer ${
                    cardCount === count
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  {count} {count === 1 ? 'Card' : 'Cards'}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Dauber Style */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Dauber Stamp Design
            </label>
            <div className="grid grid-cols-2 gap-2">
              {dauberStyles.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onUpdateDauberStyle(style.id)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                    dauberStyle === style.id
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  <span>{style.label}</span>
                  {dauberStyle === style.id && <Check className="w-4 h-4 text-amber-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Auto-Daub Switch */}
          <div className="flex items-center justify-between bg-slate-900/80 p-3.5 rounded-2xl border border-slate-700">
            <div>
              <span className="block font-bold text-sm text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" /> Auto-Daub Assistant
              </span>
              <span className="text-xs text-slate-400">
                Automatically mark cards when numbers are called
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleAutoDaub(!autoDaub)}
              className={`w-12 h-6 rounded-full transition-colors p-1 relative cursor-pointer ${
                autoDaub ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  autoDaub ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-700">
          <button
            onClick={onClose}
            className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            Save & Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
