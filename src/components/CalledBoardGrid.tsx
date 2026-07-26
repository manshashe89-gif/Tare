import React from 'react';
import { BingoColumn } from '../types';
import { COLUMNS, COLUMN_RANGES } from '../utils/bingo';

interface CalledBoardGridProps {
  calledNumbersSet: Set<number>;
  latestCalledNumber: number | null;
}

const COLUMN_COLORS: Record<BingoColumn, { bg: string; text: string; border: string }> = {
  B: { bg: 'bg-blue-600', text: 'text-blue-100', border: 'border-blue-400' },
  I: { bg: 'bg-purple-600', text: 'text-purple-100', border: 'border-purple-400' },
  N: { bg: 'bg-emerald-600', text: 'text-emerald-100', border: 'border-emerald-400' },
  G: { bg: 'bg-amber-600', text: 'text-amber-100', border: 'border-amber-400' },
  O: { bg: 'bg-rose-600', text: 'text-rose-100', border: 'border-rose-400' },
};

export const CalledBoardGrid: React.FC<CalledBoardGridProps> = ({
  calledNumbersSet,
  latestCalledNumber,
}) => {
  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Master Called Numbers Board (1 - 75)
        </h3>
        <span className="text-[11px] text-slate-400">
          Called: <strong className="text-amber-400">{calledNumbersSet.size}</strong>/75
        </span>
      </div>

      <div className="space-y-2">
        {COLUMNS.map((col) => {
          const { min, max } = COLUMN_RANGES[col];
          const numbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);

          return (
            <div key={col} className="flex items-center gap-2">
              {/* Column Badge */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-white ${COLUMN_COLORS[col].bg} shadow-sm border ${COLUMN_COLORS[col].border} flex-shrink-0`}
              >
                {col}
              </div>

              {/* Number Cells 15 across */}
              <div className="grid grid-cols-15 gap-1 flex-1">
                {numbers.map((num) => {
                  const isCalled = calledNumbersSet.has(num);
                  const isLatest = num === latestCalledNumber;

                  return (
                    <div
                      key={num}
                      className={`h-7 sm:h-8 rounded-md text-[11px] sm:text-xs font-bold flex items-center justify-center transition-all ${
                        isLatest
                          ? 'bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-400/50 ring-2 ring-amber-300 animate-bounce'
                          : isCalled
                          ? 'bg-indigo-600 text-white font-black shadow-sm'
                          : 'bg-slate-900/90 text-slate-500 border border-slate-700/50'
                      }`}
                    >
                      {num}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
