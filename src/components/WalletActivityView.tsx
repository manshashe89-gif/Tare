import React from 'react';
import { motion } from 'motion/react';
import { WalletTransaction } from '../types';
import { ArrowLeft, PlusCircle, MinusCircle, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface WalletActivityViewProps {
  balance: number;
  transactions: WalletTransaction[];
  onDeposit: () => void;
  onWithdraw: () => void;
  onBack: () => void;
}

export const WalletActivityView: React.FC<WalletActivityViewProps> = ({
  balance,
  transactions,
  onDeposit,
  onWithdraw,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative pb-20">
      {/* Top Bar Navigation */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Main
        </button>

        <span className="text-xs font-black uppercase tracking-[0.2em] text-yellow-400">
          Wallet Activity
        </span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Header Icon */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center mb-4 shadow-inner">
              <Wallet className="w-8 h-8" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1">
              Account Funds
            </p>
            {/* balanceText matching WalletActivity.kt */}
            <h2 id="balanceText" className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Balance: ${balance.toFixed(0)}
            </h2>
          </div>

          {/* Buttons matching activity_wallet.xml */}
          <div className="space-y-3 pt-2">
            <button
              id="depositBtn"
              onClick={onDeposit}
              className="w-full py-4 px-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm tracking-[0.2em] uppercase rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <PlusCircle className="w-5 h-5" />
              Deposit ($100)
            </button>

            <button
              id="withdrawBtn"
              onClick={onWithdraw}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-slate-600 text-white font-black text-xs sm:text-sm tracking-[0.2em] uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <MinusCircle className="w-5 h-5 text-rose-400" />
              Withdraw ($100)
            </button>
          </div>

          {/* Transactions List */}
          <div className="pt-6 border-t border-slate-700/80">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
              Recent Transactions
            </h3>

            {transactions.length === 0 ? (
              <p className="text-xs text-slate-500 text-center italic py-4">
                No wallet transactions recorded yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 bg-slate-900/80 border border-slate-800 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      {tx.type === 'deposit' ? (
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <ArrowDownLeft className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <span className="font-bold capitalize text-white block">
                          {tx.type}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`font-black ${
                        tx.type === 'deposit' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.type === 'deposit' ? '+' : '-'}${tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};
