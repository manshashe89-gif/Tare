import React from 'react';
import { motion } from 'motion/react';
import { User } from '../types';
import { ArrowLeft, User as UserIcon, ShieldCheck, Mail, Key, Phone, Edit3 } from 'lucide-react';

interface ProfileActivityViewProps {
  user: User;
  onEditProfile: () => void;
  onBack: () => void;
}

export const ProfileActivityView: React.FC<ProfileActivityViewProps> = ({
  user,
  onEditProfile,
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
          Profile Activity
        </span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Header Title matching activity_profile.xml */}
          <div className="border-b border-slate-700/80 pb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-yellow-400 overflow-hidden flex items-center justify-center shrink-0">
                {user.image ? (
                  <img src={user.image} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-8 h-8 text-yellow-400" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                  {user.name || user.displayName || 'My Profile'}
                </h2>
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">
                  Firestore User Record
                </p>
              </div>
            </div>

            <button
              id="editProfileBtn"
              onClick={onEditProfile}
              className="p-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          </div>

          {/* User Fields matching activity_profile.xml */}
          <div className="space-y-4">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 flex items-center justify-center shrink-0 mt-0.5">
                <UserIcon className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Full Name
                </span>
                <p id="nameText" className="text-base font-bold text-white tracking-tight break-all">
                  Name : {user.name || user.displayName || 'Not Set'}
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Phone className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Phone Number
                </span>
                <p id="phoneText" className="text-base font-bold text-white tracking-tight break-all">
                  Phone : {user.phone || 'Not Set'}
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                <Mail className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Email Address
                </span>
                <p id="emailText" className="text-base font-bold text-white tracking-tight break-all">
                  Email : {user.email}
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <Key className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Firebase UID
                </span>
                <p id="uidText" className="text-base font-mono font-bold text-yellow-400 tracking-tight break-all">
                  User ID : {user.uid}
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  User Role (role = "user" | "admin")
                </span>
                <p id="roleText" className="text-base font-mono font-black tracking-tight uppercase text-emerald-400">
                  Role : {user.role || 'user'}
                </p>
              </div>
            </div>
          </div>

          {/* Account Details Box */}
          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase text-[10px] tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Authenticated Session Verified
            </div>
            <p className="text-[11px] text-slate-400">
              Account created on {new Date(user.createdAt).toLocaleDateString()}. State synchronized with Android Firebase Firestore document rules.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
