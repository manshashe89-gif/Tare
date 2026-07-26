import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { User } from '../types';
import { ArrowLeft, Camera, User as UserIcon, Phone, Save, CheckCircle2 } from 'lucide-react';

interface EditProfileActivityViewProps {
  user: User;
  onSaveProfile: (updatedData: { name: string; phone: string; image?: string }) => void;
  onBack: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
];

export const EditProfileActivityView: React.FC<EditProfileActivityViewProps> = ({
  user,
  onSaveProfile,
  onBack,
}) => {
  const [name, setName] = useState(user.name || user.displayName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [imageUri, setImageUri] = useState<string | undefined>(user.image);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUri(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ name, phone, image: imageUri });
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative pb-20">
      {/* Top Header */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </button>

        <span className="text-xs font-black uppercase tracking-[0.2em] text-yellow-400">
          Edit Profile Activity
        </span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
        >
          <div className="border-b border-slate-700/80 pb-4">
            <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
              <UserIcon className="w-6 h-6 text-yellow-400" />
              Edit Profile
            </h2>
            <p className="text-[11px] text-slate-400 uppercase tracking-widest mt-1 font-bold">
              Update Firestore Document fields (users/{user.uid})
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* Profile Image & Select Photo Button matching activity_edit_profile.xml */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div className="w-28 h-28 rounded-full bg-slate-900 border-2 border-amber-400/80 shadow-lg shadow-amber-400/20 overflow-hidden flex items-center justify-center">
                  {imageUri ? (
                    <img
                      id="profileImage"
                      src={imageUri}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-14 h-14 text-slate-500" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-yellow-400 text-slate-950 rounded-full shadow-md hover:bg-yellow-300 transition-transform active:scale-95 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              <button
                id="selectImageBtn"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 uppercase tracking-wider cursor-pointer transition-colors"
              >
                Select Photo
              </button>

              {/* Preset Avatar Selection Option */}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Or pick preset:
                </span>
                {PRESET_AVATARS.map((avatar, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageUri(avatar)}
                    className="w-8 h-8 rounded-full overflow-hidden border border-slate-600 hover:border-yellow-400 transition-all cursor-pointer"
                  >
                    <img src={avatar} alt="Preset" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Name Edit Input matching activity_edit_profile.xml */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5 text-yellow-400" />
                Full Name
              </label>
              <input
                id="nameEdit"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-slate-900 border border-slate-700 focus:border-yellow-400 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-colors"
              />
            </div>

            {/* Phone Edit Input matching activity_edit_profile.xml */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-yellow-400" />
                Phone Number
              </label>
              <input
                id="phoneEdit"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (+251 ...)"
                className="w-full bg-slate-900 border border-slate-700 focus:border-yellow-400 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-colors"
              />
            </div>

            {/* Save Button matching activity_edit_profile.xml */}
            <button
              id="saveBtn"
              type="submit"
              className="w-full py-3.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <Save className="w-5 h-5" />
              Save Profile
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
};
