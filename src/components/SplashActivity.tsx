import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { User, isAdmin } from '../types';

interface SplashActivityProps {
  user: User | null;
  onFinish: (targetActivity: 'login' | 'admin' | 'main') => void;
}

export const SplashActivity: React.FC<SplashActivityProps> = ({ user, onFinish }) => {
  useEffect(() => {
    // AuthRepository.getCurrentUser() simulation with 2s delay
    const timer = setTimeout(() => {
      if (!user) {
        onFinish('login');
      } else if (isAdmin(user)) {
        onFinish('admin');
      } else {
        onFinish('main');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [user, onFinish]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Glow */}
      <div className="absolute w-[500px] h-[500px] bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center text-center z-10"
      >
        <div className="flex gap-2 mb-6">
          <div className="w-14 h-14 rounded-full bg-rose-500 flex items-center justify-center font-black text-2xl shadow-xl border-4 border-white/10 text-white animate-bounce">
            B
          </div>
          <div className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center font-black text-2xl shadow-xl border-4 border-white/10 text-white animate-bounce [animation-delay:0.1s]">
            I
          </div>
          <div className="w-14 h-14 rounded-full bg-yellow-400 flex items-center justify-center font-black text-2xl shadow-xl border-4 border-white/10 text-slate-900 animate-bounce [animation-delay:0.2s]">
            N
          </div>
          <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center font-black text-2xl shadow-xl border-4 border-white/10 text-white animate-bounce [animation-delay:0.3s]">
            G
          </div>
          <div className="w-14 h-14 rounded-full bg-sky-500 flex items-center justify-center font-black text-2xl shadow-xl border-4 border-white/10 text-white animate-bounce [animation-delay:0.4s]">
            O
          </div>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white mb-2">
          ሻሸመኔ ጌም
        </h1>
        <p className="text-xs tracking-[0.3em] font-black uppercase text-yellow-400 mb-6 italic">
          com.example.bingoapp &bull; SplashActivity
        </p>

        {/* Android style ProgressBar / Spinner */}
        <div className="flex items-center gap-3 bg-slate-800/90 px-6 py-3 rounded-full border border-slate-700/80 shadow-inner">
          <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs uppercase font-black text-slate-300 tracking-wider">
            AuthRepository.getCurrentUser()...
          </span>
        </div>

        {user && (
          <div className="mt-4 text-[11px] font-mono font-bold text-slate-400 bg-slate-900/80 px-4 py-1.5 rounded-lg border border-slate-800">
            Current User: <span className="text-white">{user.name || user.email}</span> | Role: <span className={isAdmin(user) ? "text-yellow-400 uppercase font-black" : "text-emerald-400"}>{user.role || 'user'}</span>
          </div>
        )}
      </motion.div>

      <div className="absolute bottom-6 text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
        Powered by Android FirebaseAuth & Firestore users collection
      </div>
    </div>
  );
};
