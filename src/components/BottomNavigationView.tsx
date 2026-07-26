import React from 'react';
import { ActivityScreen } from '../types';
import { Home, Wallet, History, User } from 'lucide-react';

interface BottomNavigationViewProps {
  currentScreen: ActivityScreen;
  onNavigate: (screen: ActivityScreen) => void;
}

export const BottomNavigationView: React.FC<BottomNavigationViewProps> = ({
  currentScreen,
  onNavigate,
}) => {
  // Only show bottom navigation on main, wallet, history, profile
  const navScreens: ActivityScreen[] = ['main', 'wallet', 'history', 'profile'];
  if (!navScreens.includes(currentScreen)) return null;

  const navItems = [
    { id: 'main' as ActivityScreen, label: 'Home', icon: Home },
    { id: 'wallet' as ActivityScreen, label: 'Wallet', icon: Wallet },
    { id: 'history' as ActivityScreen, label: 'History', icon: History },
    { id: 'profile' as ActivityScreen, label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 z-40 max-w-md mx-auto sm:max-w-xl md:max-w-2xl lg:max-w-4xl shadow-2xl">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
                isActive
                  ? 'text-yellow-400 font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 scale-110'
                    : 'bg-transparent'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider mt-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
