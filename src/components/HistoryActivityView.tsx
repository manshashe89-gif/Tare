import React from 'react';
import { motion } from 'motion/react';
import { HistoryItem } from '../types';
import { ArrowLeft, History, Trophy, Dices, Wallet } from 'lucide-react';

interface HistoryActivityViewProps {
  historyItems: HistoryItem[];
  onBack: () => void;
}

export const HistoryActivityView: React.FC<HistoryActivityViewProps> = ({
  historyItems,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative pb-20">
      {/* Top Header */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Main
        </button>

        <span className="text-xs font-black uppercase tracking-[0.2em] text-yellow-400">
          History Activity
        </span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
        >
          <div className="border-b border-slate-700/80 pb-4">
            <h2 className="text-3xl font-black uppercase tracking-tight text-white flex items-center gap-3">
              <History className="w-8 h-8 text-yellow-400" />
              Activity History
            </h2>
            <p className="text-[11px] text-slate-400 uppercase tracking-widest mt-1 font-bold">
              Game Draws, Wins, & Wallet Transactions
            </p>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {historyItems.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/50 rounded-xl border border-slate-800">
                <Dices className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  No activity history logged yet.
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Play quick draw games or manage your wallet to generate logs.
                </p>
              </div>
            ) : (
              historyItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-900/90 border border-slate-700/80 p-4 rounded-xl flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        item.type === 'game'
                          ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/30'
                          : 'bg-emerald-400/20 text-emerald-400 border border-emerald-400/30'
                      }`}
                    >
                      {item.type === 'game' ? (
                        <Trophy className="w-5 h-5" />
                      ) : (
                        <Wallet className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <span className="font-bold text-sm text-white block">
                        {item.title}
                      </span>
                      <p className="text-xs text-slate-300">{item.detail}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 text-right shrink-0">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};
