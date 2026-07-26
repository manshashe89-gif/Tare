import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Sparkles, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { User } from '../types';

interface LoginActivityProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginActivity: React.FC<LoginActivityProps> = ({ onLoginSuccess }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const [isLoading, setIsLoading] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAuthAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('Please fill in both email and password.');
      return;
    }

    if (isRegistering && !name.trim()) {
      showToast('Please enter your full name for registration.');
      return;
    }

    if (!email.includes('@')) {
      showToast(isRegistering ? 'Registration Failed: Invalid email format.' : 'Login Failed: Invalid email format.');
      return;
    }

    if (password.length < 4) {
      showToast(isRegistering ? 'Registration Failed: Password too short.' : 'Login Failed: Password too short.');
      return;
    }

    setIsLoading(true);

    // Simulate AuthRepository.register(email, password) & UserRepository.saveUser(user)
    setTimeout(() => {
      setIsLoading(false);
      
      const uid = 'usr_' + Math.random().toString(36).substring(2, 10);
      const user: User = {
        uid,
        name: isRegistering ? name.trim() : email.split('@')[0],
        email: email.trim(),
        phone: isRegistering ? phone.trim() : '',
        displayName: isRegistering ? name.trim() : email.split('@')[0],
        balance: 0.0,
        createdAt: new Date().toISOString(),
      };

      showToast(isRegistering ? 'Registration Successful' : 'Login Successful!', 'success');
      
      setTimeout(() => {
        onLoginSuccess(user);
      }, 500);
    }, 600);
  };

  const handleQuickDemoLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('bingo123');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const user: User = {
        uid: 'demo_' + Math.random().toString(36).substring(2, 10),
        email: demoEmail,
        displayName: demoEmail.split('@')[0],
        createdAt: new Date().toISOString(),
      };
      onLoginSuccess(user);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col lg:flex-row overflow-x-hidden font-sans relative">
      {/* Background Dot Matrix Pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Left / Hero Branding Section */}
      <div className="lg:w-7/12 flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12 relative z-10">
        <div className="flex gap-2.5 sm:gap-3 mb-8">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-rose-500 flex items-center justify-center font-black text-xl sm:text-2xl shadow-xl border-2 sm:border-4 border-white/10 text-white">
            B
          </div>
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-amber-500 flex items-center justify-center font-black text-xl sm:text-2xl shadow-xl border-2 sm:border-4 border-white/10 text-white">
            I
          </div>
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-yellow-400 flex items-center justify-center font-black text-xl sm:text-2xl shadow-xl border-2 sm:border-4 border-white/10 text-slate-900">
            N
          </div>
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-emerald-500 flex items-center justify-center font-black text-xl sm:text-2xl shadow-xl border-2 sm:border-4 border-white/10 text-white">
            G
          </div>
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-sky-500 flex items-center justify-center font-black text-xl sm:text-2xl shadow-xl border-2 sm:border-4 border-white/10 text-white">
            O
          </div>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-[90px] font-black leading-[0.85] tracking-tighter uppercase mb-6 drop-shadow-2xl">
          ሻሸመኔ
          <br />
          <span className="text-yellow-400">ጌም</span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl font-light tracking-tight max-w-md mb-8 sm:mb-12">
          Experience high-stakes competitive bingo. Join millions of players in real-time matches with auto-calling & live daubing.
        </p>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="h-[2px] w-12 sm:w-16 bg-slate-700" />
          <span className="text-[11px] tracking-[0.4em] uppercase font-black text-slate-500 italic">
            com.example.bingoapp
          </span>
        </div>
      </div>

      {/* Right Section / Auth Form Container */}
      <div className="lg:w-5/12 flex items-center justify-center bg-[#1e293b] p-8 sm:p-12 lg:p-16 shadow-2xl relative border-t lg:border-t-0 lg:border-l border-white/10 z-10">
        <div className="w-full max-w-md relative z-20">
          <div className="mb-10">
            <span className="text-yellow-400 font-bold tracking-widest text-xs uppercase mb-2 block">
              {isRegistering ? 'New Player Account' : 'Lounge Entrance'}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-3 tracking-tight uppercase italic text-white">
              {isRegistering ? 'Register' : 'Login'}
            </h2>
            <div className="h-1.5 w-16 bg-yellow-400" />
          </div>

          <form onSubmit={handleAuthAction} className="space-y-6">
            {isRegistering && (
              <>
                <div className="group">
                  <label htmlFor="name" className="block text-[11px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1 group-focus-within:text-yellow-400 transition-colors">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="e.g. Abebe Bikila"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent border-b-2 border-slate-700 py-2.5 text-base sm:text-lg font-bold tracking-tight text-white placeholder-slate-600 focus:outline-none focus:border-yellow-400 transition-colors"
                  />
                </div>

                <div className="group">
                  <label htmlFor="phone" className="block text-[11px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1 group-focus-within:text-yellow-400 transition-colors">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="+251 911 234 567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent border-b-2 border-slate-700 py-2.5 text-base sm:text-lg font-bold tracking-tight text-white placeholder-slate-600 focus:outline-none focus:border-yellow-400 transition-colors"
                  />
                </div>
              </>
            )}

            <div className="group">
              <label htmlFor="email" className="block text-[11px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1 group-focus-within:text-yellow-400 transition-colors">
                User Identifier (Email)
              </label>
              <input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-b-2 border-slate-700 py-2.5 text-base sm:text-lg font-bold tracking-tight text-white placeholder-slate-600 focus:outline-none focus:border-yellow-400 transition-colors"
              />
            </div>

            <div className="group">
              <label htmlFor="password" className="block text-[11px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1 group-focus-within:text-yellow-400 transition-colors">
                Security Key (Password)
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-b-2 border-slate-700 py-2.5 text-base sm:text-lg font-bold tracking-tight text-white placeholder-slate-600 focus:outline-none focus:border-yellow-400 transition-colors"
              />
            </div>

            <div className="pt-4">
              {isRegistering ? (
                <button
                  id="registerBtn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-yellow-400 text-slate-900 font-black py-4 text-xs sm:text-sm tracking-[0.25em] hover:bg-yellow-300 transition-all shadow-[0_15px_30px_-10px_rgba(250,204,21,0.35)] uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-block w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Register Account
                    </>
                  )}
                </button>
              ) : (
                <button
                  id="loginBtn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-yellow-400 text-slate-900 font-black py-4 text-xs sm:text-sm tracking-[0.25em] hover:bg-yellow-300 transition-all shadow-[0_15px_30px_-10px_rgba(250,204,21,0.35)] uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-block w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      Enter Game Lobby
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Mode Switcher */}
          <div className="mt-6 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
            {isRegistering ? 'Registered Player?' : "Need an account?"}{' '}
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-yellow-400 hover:underline font-black ml-1 cursor-pointer uppercase"
            >
              {isRegistering ? 'Sign In Here' : 'Create Account'}
            </button>
          </div>

          {/* Quick Demo Accounts */}
          <div className="mt-10 pt-6 border-t border-slate-700/60">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 text-center">
              Instant Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('bingomaster@example.com')}
                className="px-3 py-2.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg border border-slate-600/80 transition-colors flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                Bingo Master
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('luckycaller@example.com')}
                className="px-3 py-2.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg border border-slate-600/80 transition-colors flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                Lucky Caller
              </button>
            </div>
          </div>

          {/* System Footer */}
          <div className="mt-12 pt-6 border-t border-slate-700/50 flex justify-between items-center text-[10px] font-black text-slate-500 tracking-widest uppercase italic">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> System Online
            </div>
            <span>v2.4.0</span>
          </div>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className={`fixed bottom-6 right-6 px-6 py-3.5 rounded-none border-l-4 shadow-2xl flex items-center gap-3 z-50 text-xs uppercase font-black tracking-wider ${
            toastType === 'success'
              ? 'bg-slate-900 border-emerald-500 text-emerald-300'
              : 'bg-slate-900 border-rose-500 text-rose-300'
          }`}
        >
          {toastType === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400" />
          )}
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </div>
  );
};

