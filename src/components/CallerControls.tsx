import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CalledNumber, BingoColumn, GameStatus } from '../types';
import { Play, Pause, SkipForward, RotateCcw, Volume2, VolumeX, FastForward, Wand2, Sparkles } from 'lucide-react';

interface CallerControlsProps {
  currentCall: CalledNumber | null;
  recentCalls: CalledNumber[];
  calledCount: number;
  gameStatus: GameStatus;
  autoCallSpeed: number; // in ms
  soundEnabled: boolean;
  smartAutoDaub: boolean;
  onStartAutoCall: () => void;
  onPauseAutoCall: () => void;
  onCallNextNumber: () => void;
  onResetCalls: () => void;
  onSpeedChange: (speedMs: number) => void;
  onToggleSound: () => void;
  onToggleSmartAutoDaub: () => void;
}

const COLUMN_BALL_STYLES: Record<BingoColumn, { bg: string; border: string; glow: string }> = {
  B: { bg: 'bg-blue-600', border: 'border-blue-400', glow: 'shadow-blue-500/50' },
  I: { bg: 'bg-purple-600', border: 'border-purple-400', glow: 'shadow-purple-500/50' },
  N: { bg: 'bg-emerald-600', border: 'border-emerald-400', glow: 'shadow-emerald-500/50' },
  G: { bg: 'bg-amber-600', border: 'border-amber-400', glow: 'shadow-amber-500/50' },
  O: { bg: 'bg-rose-600', border: 'border-rose-400', glow: 'shadow-rose-500/50' },
};

export const CallerControls: React.FC<CallerControlsProps> = ({
  currentCall,
  recentCalls,
  calledCount,
  gameStatus,
  autoCallSpeed,
  soundEnabled,
  smartAutoDaub,
  onStartAutoCall,
  onPauseAutoCall,
  onCallNextNumber,
  onResetCalls,
  onSpeedChange,
  onToggleSound,
  onToggleSmartAutoDaub,
}) => {
  const isPlaying = gameStatus === 'playing';

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
      {/* Top Banner Status & Progress */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              {isPlaying && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className={`relative inline-flex rounded-full h-3 w-3 ${isPlaying ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </span>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {isPlaying ? 'Auto-Calling Numbers' : gameStatus === 'paused' ? 'Caller Paused' : 'Ready to Call'}
            </span>
          </div>

          <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-800">
            {calledCount} / 75 Calls
          </span>
        </div>

        {/* Big Called Ball Display */}
        <div className="my-4 flex flex-col items-center justify-center min-h-[160px]">
          <AnimatePresence mode="wait">
            {currentCall ? (
              <motion.div
                key={currentCall.number}
                initial={{ scale: 0.3, opacity: 0, rotate: -45 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 ${COLUMN_BALL_STYLES[currentCall.column].bg} ${COLUMN_BALL_STYLES[currentCall.column].border} shadow-2xl ${COLUMN_BALL_STYLES[currentCall.column].glow} flex flex-col items-center justify-center text-white relative`}
              >
                <span className="text-sm font-black tracking-widest uppercase opacity-90">
                  {currentCall.column}
                </span>
                <span className="text-4xl sm:text-5xl font-black drop-shadow-md">
                  {currentCall.number}
                </span>
              </motion.div>
            ) : (
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 border-dashed border-slate-700 bg-slate-900/60 flex flex-col items-center justify-center text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Press Call</span>
                <span className="text-2xl font-black text-slate-600">--</span>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Recent Called Numbers Reel */}
        <div className="mt-4">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Recent Numbers
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {recentCalls.length === 0 ? (
              <span className="text-xs text-slate-500 italic">No numbers called yet</span>
            ) : (
              recentCalls.map((item) => (
                <div
                  key={`${item.number}-${item.timestamp}`}
                  className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-xs font-black text-white border ${COLUMN_BALL_STYLES[item.column].bg} ${COLUMN_BALL_STYLES[item.column].border}`}
                >
                  {item.column}-{item.number}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Controller Buttons & Controls */}
      <div className="mt-6 pt-4 border-t border-slate-700/60 space-y-3">
        {/* Play/Pause & Next Buttons */}
        <div className="grid grid-cols-2 gap-2">
          {isPlaying ? (
            <button
              onClick={onPauseAutoCall}
              className="py-2.5 px-4 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-xl border border-amber-500/40 transition-colors cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <Pause className="w-4 h-4 fill-amber-300" />
              Pause
            </button>
          ) : (
            <button
              onClick={onStartAutoCall}
              disabled={calledCount >= 75}
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <Play className="w-4 h-4 fill-white" />
              Auto Call
            </button>
          )}

          <button
            onClick={onCallNextNumber}
            disabled={calledCount >= 75}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            <SkipForward className="w-4 h-4" />
            Next Ball
          </button>
        </div>

        {/* Speed Slider & Sound Toggle */}
        <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-2.5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <FastForward className="w-4 h-4 text-amber-400" />
            <span>Speed: {(autoCallSpeed / 1000).toFixed(1)}s</span>
          </div>

          <input
            type="range"
            min="1000"
            max="8000"
            step="500"
            value={autoCallSpeed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-24 sm:w-28 accent-amber-400 cursor-pointer"
          />

          <button
            onClick={onToggleSound}
            className="p-1.5 text-slate-300 hover:text-amber-400 rounded-lg hover:bg-slate-800 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
        </div>

        {/* Smart Auto-Dauber Toggle Button */}
        <button
          onClick={onToggleSmartAutoDaub}
          className={`w-full py-2.5 px-3 rounded-xl border text-xs font-black uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer ${
            smartAutoDaub
              ? 'bg-gradient-to-r from-indigo-600 to-amber-500 text-white border-yellow-300 shadow-md shadow-indigo-500/20'
              : 'bg-slate-900/80 text-slate-400 border-slate-700/80 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Wand2 className={`w-4 h-4 ${smartAutoDaub ? 'text-yellow-300 animate-bounce' : 'text-slate-500'}`} />
            <span>ስማርት አውቶ-ዳውበር (Auto-Daub)</span>
          </div>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              smartAutoDaub ? 'bg-yellow-400 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {smartAutoDaub ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Reset Calls Button */}
        <button
          onClick={onResetCalls}
          className="w-full py-2 bg-slate-700/40 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Board & Clear Calls
        </button>
      </div>
    </div>
  );
};
