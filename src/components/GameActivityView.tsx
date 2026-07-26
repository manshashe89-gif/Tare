import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  BingoCard,
  CalledNumber,
  WinningPattern,
  GameStatus,
  DauberStyle,
  User,
} from '../types';
import { ArrowLeft, Dices, RefreshCw, Trophy, Sparkles, Bot, Volume2, Wand2 } from 'lucide-react';
import { CallerControls } from './CallerControls';
import { BingoCardView } from './BingoCardView';
import { CalledBoardGrid } from './CalledBoardGrid';
import { SmartAIAssistantModal } from './SmartAIAssistantModal';
import { getLocalSmartCommentary, analyzeCardSmartStats } from '../utils/smartBingoAnalyzer';

interface GameActivityViewProps {
  user: User;
  cards: BingoCard[];
  calledNumbers: CalledNumber[];
  calledNumbersSet: Set<number>;
  gameStatus: GameStatus;
  autoCallSpeed: number;
  soundEnabled: boolean;
  dauberStyle: DauberStyle;
  winningCard: BingoCard | null;
  winningCellsSet: Set<string>;
  winningPattern: WinningPattern;
  onStartAutoCall: () => void;
  onPauseAutoCall: () => void;
  onCallNextNumber: () => void;
  onResetCalls: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleSound: () => void;
  onCellClick: (cardId: string, row: number, col: number) => void;
  onClaimBingo: (card: BingoCard) => void;
  onBackToMain: () => void;
  onAddHistoryItem: (title: string, detail: string, type: 'game' | 'wallet') => void;
}

export const GameActivityView: React.FC<GameActivityViewProps> = ({
  user,
  cards,
  calledNumbers,
  calledNumbersSet,
  gameStatus,
  autoCallSpeed,
  soundEnabled,
  dauberStyle,
  winningCard,
  winningCellsSet,
  winningPattern,
  onStartAutoCall,
  onPauseAutoCall,
  onCallNextNumber,
  onResetCalls,
  onSpeedChange,
  onToggleSound,
  onCellClick,
  onClaimBingo,
  onBackToMain,
  onAddHistoryItem,
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'arena'>('quick');

  // Smart State
  const [smartAutoDaub, setSmartAutoDaub] = useState<boolean>(true);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState<boolean>(false);
  const [liveCommentary, setLiveCommentary] = useState<string>(
    'እንኳን ደህና መጡ! ሻሸመኔ ስማርት ቢንጎ ተጀምሯል።'
  );

  // Quick Draw Mode state matching GameActivity.kt
  const [luckyNumber, setLuckyNumber] = useState<number | null>(null);
  const [drawNumber, setDrawNumber] = useState<number | null>(null);
  const [resultMessage, setResultMessage] = useState<string>('Press Play');
  const [hasPlayedQuick, setHasPlayedQuick] = useState<boolean>(false);

  // DrawRepository & GameViewModel state matching Kotlin prompt
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [currentDrawnNumber, setCurrentDrawnNumber] = useState<number | null>(null);

  // DrawRepository.drawNumber() & GameViewModel.draw()
  const handleGameViewModelDraw = () => {
    const available = Array.from({ length: 75 }, (_, i) => i + 1).filter(
      (n) => !drawnNumbers.includes(n)
    );
    if (available.length === 0) {
      setCurrentDrawnNumber(-1);
      return;
    }
    const randomIndex = Math.floor(Math.random() * available.length);
    const num = available[randomIndex];
    const newDrawn = [...drawnNumbers, num];
    setDrawnNumbers(newDrawn);
    setCurrentDrawnNumber(num);

    onAddHistoryItem(
      'GameViewModel Draw',
      `Drawn Number : ${num} | Total Drawn: ${newDrawn.length}/75 (Saved to Firestore games collection)`,
      'game'
    );
  };

  // BingoChecker utility matching object BingoChecker (Rows, Columns, Main Diagonal, Second Diagonal)
  const ticketToBoard = (ticket: number[]): number[][] => {
    const board: number[][] = [];
    if (ticket.length !== 25) return board;
    for (let r = 0; r < 5; r++) {
      board.push(ticket.slice(r * 5, r * 5 + 5));
    }
    return board;
  };

  const checkBingoWithChecker = (ticket: number[], drawn: number[]): boolean => {
    if (ticket.length !== 25) return false;
    const board = ticketToBoard(ticket);
    if (board.length !== 5) return false;

    // Rows
    for (const row of board) {
      if (row.length === 5 && row.every((it) => drawn.includes(it))) {
        return true;
      }
    }

    // Columns
    for (let c = 0; c < 5; c++) {
      let win = true;
      for (let r = 0; r < 5; r++) {
        if (!drawn.includes(board[r][c])) {
          win = false;
          break;
        }
      }
      if (win) return true;
    }

    // Main diagonal
    let diagonal = true;
    for (let i = 0; i < 5; i++) {
      if (!drawn.includes(board[i][i])) {
        diagonal = false;
        break;
      }
    }
    if (diagonal) return true;

    // Second diagonal
    diagonal = true;
    for (let i = 0; i < 5; i++) {
      if (!drawn.includes(board[i][4 - i])) {
        diagonal = false;
        break;
      }
    }

    return diagonal;
  };

  // PrizeRepository state matching class PrizeRepository
  const [winnerRewarded, setWinnerRewarded] = useState<boolean>(false);
  const [showWinnerToast, setShowWinnerToast] = useState<boolean>(false);

  // rewardWinner(uid) calling prizeRepository.addPrize(uid, 500.0)
  const rewardWinner = (uid: string) => {
    if (winnerRewarded) return;
    setWinnerRewarded(true);
    setShowWinnerToast(true);

    onAddHistoryItem(
      'PrizeRepository.addPrize',
      `🎉 BINGO! You won 500 Coins (uid: ${uid}). Updated balance in Firestore users collection.`,
      'wallet'
    );
  };

  // TicketViewModel & TicketRepository state matching Ticket.kt
  const [ticketNumbers, setTicketNumbers] = useState<number[]>([]);
  const [markedNumbers, setMarkedNumbers] = useState<Set<number>>(new Set());

  // Auto-check BingoChecker.hasBingo(board, drawnNumbers) and reward winner
  useEffect(() => {
    if (ticketNumbers.length === 25) {
      const effectiveDrawn = Array.from(
        new Set([...drawnNumbers, ...Array.from(markedNumbers)])
      );
      if (checkBingoWithChecker(ticketNumbers, effectiveDrawn)) {
        rewardWinner(user.uid);
      }
    }
  }, [ticketNumbers, drawnNumbers, markedNumbers, user.uid]);

  // TicketRepository.generateTicket(): (1..75).shuffled().take(25)
  const handleCreateTicket = () => {
    const generated = Array.from({ length: 75 }, (_, i) => i + 1)
      .sort(() => Math.random() - 0.5)
      .slice(0, 25);
    setTicketNumbers(generated);
    setMarkedNumbers(new Set());
    onAddHistoryItem('Ticket Generated', 'Saved 25-number ticket to Firestore tickets collection', 'game');
  };

  const currentCall = calledNumbers[0] || null;

  // Find best card status across all cards
  let bestMissingCount = 5;
  cards.forEach((c) => {
    const stats = analyzeCardSmartStats(c, winningPattern);
    if (stats.minMissingToBingo < bestMissingCount) {
      bestMissingCount = stats.minMissingToBingo;
    }
  });

  // Voice Caller & Smart Commentary effect on new call
  useEffect(() => {
    if (!currentCall) return;

    // Web Speech synthesis for voice caller
    if (soundEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `${currentCall.column} ${currentCall.number}`
      );
      utterance.rate = 1.1;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }

    // Update Live Commentary
    const commentary = getLocalSmartCommentary(
      `${currentCall.column}-${currentCall.number}`,
      calledNumbersSet.size,
      bestMissingCount
    );
    setLiveCommentary(commentary);

    // Smart Auto-Daubing logic
    if (smartAutoDaub) {
      cards.forEach((card) => {
        card.grid.forEach((row, rIdx) => {
          row.forEach((cell, cIdx) => {
            if (cell.number === currentCall.number && !cell.daubed) {
              onCellClick(card.id, rIdx, cIdx);
            }
          });
        });
      });
    }
  }, [currentCall?.number, smartAutoDaub, soundEnabled]);

  // Play button click handler matching GameActivity.kt Kotlin logic
  const handlePlayQuickDraw = () => {
    const lucky = Math.floor(Math.random() * 75) + 1;
    const draw = Math.floor(Math.random() * 75) + 1;

    setLuckyNumber(lucky);
    setDrawNumber(draw);
    setHasPlayedQuick(true);

    if (lucky === draw) {
      const msg = '🎉 You Win!';
      setResultMessage(msg);
      onAddHistoryItem('Quick Draw Win!', `Matched number #${lucky}`, 'game');
    } else {
      const msg = `Draw Number : ${draw}\nTry Again`;
      setResultMessage(msg);
      onAddHistoryItem('Quick Draw Played', `Lucky: #${lucky} vs Draw: #${draw}`, 'game');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative">
      {/* Toast Notification matching Toast.makeText(this, "🎉 BINGO! You won 500 Coins", Toast.LENGTH_LONG).show() */}
      {showWinnerToast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 font-black text-sm sm:text-base px-6 py-3 rounded-2xl shadow-2xl border-2 border-emerald-300 flex items-center gap-3 animate-bounce"
        >
          <Trophy className="w-6 h-6 text-slate-950 fill-yellow-300" />
          <span>🎉 BINGO! You won 500 Coins</span>
          <button
            onClick={() => setShowWinnerToast(false)}
            className="ml-3 text-slate-900 hover:text-white font-bold text-xs bg-emerald-600/80 px-2 py-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        </motion.div>
      )}

      {/* Top Navigation */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <button
          onClick={onBackToMain}
          className="flex items-center gap-2 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Main
        </button>

        {/* Smart AI Assistant Button */}
        <button
          onClick={() => setIsAIAssistantOpen(true)}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2 rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
        >
          <Bot className="w-4 h-4 fill-slate-950" />
          <span className="hidden sm:inline">የሻሸመኔ</span> ስማርት ረዳት
        </button>

        {/* Tab Selector */}
        <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('quick')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'quick'
                ? 'bg-yellow-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Quick Draw
          </button>
          <button
            onClick={() => setActiveTab('arena')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'arena'
                ? 'bg-yellow-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Bingo Arena
          </button>
        </div>
      </header>

      {/* Mode 1: Quick Draw Mode matching GameActivity.kt & activity_game.xml */}
      {activeTab === 'quick' ? (
        <main className="flex-1 max-w-lg w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-6"
          >
            <div>
              <span className="text-yellow-400 text-[10px] font-black uppercase tracking-[0.25em] block mb-1">
                GameActivity.kt
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white flex items-center justify-center gap-2">
                <Dices className="w-7 h-7 text-yellow-400" />
                Random Number Draw
              </h2>
            </div>

            {/* activity_game.xml numberText */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-700 shadow-inner">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Player Ball
              </span>
              <h3 id="numberText" className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {hasPlayedQuick ? `Your Number : ${luckyNumber}` : 'Your Number'}
              </h3>
            </div>

            {/* activity_game.xml resultText */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-700 shadow-inner min-h-[100px] flex items-center justify-center">
              <p
                id="resultText"
                className={`text-xl sm:text-2xl font-black whitespace-pre-line ${
                  resultMessage.includes('Win') ? 'text-emerald-400 animate-pulse' : 'text-slate-300'
                }`}
              >
                {resultMessage}
              </p>
            </div>

            {/* activity_game.xml playBtn */}
            <button
              id="playBtn"
              onClick={handlePlayQuickDraw}
              className="w-full py-4 px-6 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-sm tracking-[0.25em] uppercase rounded-xl transition-all shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <RefreshCw className="w-5 h-5" />
              PLAY
            </button>

            {/* DrawRepository & GameViewModel Section (activity_game.xml numberText & drawBtn) */}
            <div className="border-t border-slate-700/80 pt-6 space-y-4">
              <div className="text-left">
                <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                  DrawRepository & GameViewModel (games collection)
                </span>
                <h4 className="text-sm font-bold text-white uppercase tracking-tight">
                  GameViewModel Draw Controller
                </h4>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    TextView (R.id.numberText)
                  </span>
                  <span className="text-[10px] font-mono text-amber-400">
                    Drawn Count: {drawnNumbers.length}/75
                  </span>
                </div>

                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                  <span
                    id="numberText"
                    className="text-2xl sm:text-3xl font-black text-amber-400 tracking-tight block"
                  >
                    {currentDrawnNumber === null
                      ? 'Waiting...'
                      : currentDrawnNumber === -1
                      ? 'All Numbers Drawn'
                      : `Drawn Number : ${currentDrawnNumber}`}
                  </span>
                </div>

                <button
                  id="drawBtn"
                  type="button"
                  onClick={handleGameViewModelDraw}
                  className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs tracking-[0.2em] uppercase rounded-lg transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <Dices className="w-4 h-4" />
                  DRAW
                </button>

                {drawnNumbers.length > 0 && (
                  <div className="text-left pt-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                      History (DrawRepository.getDrawnNumbers()):
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto p-2 bg-slate-950/60 rounded-lg border border-slate-800">
                      {drawnNumbers.map((num, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-bold rounded-md"
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* TicketRepository / TicketViewModel GridView Section matching ticketGrid */}
            <div className="border-t border-slate-700/80 pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <span className="text-[10px] font-black uppercase text-yellow-400 tracking-wider block">
                    TicketRepository & Firestore tickets
                  </span>
                  <h4 className="text-sm font-bold text-white uppercase tracking-tight">
                    Ticket TicketViewModel Grid
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={handleCreateTicket}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-xs font-bold text-yellow-400 uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Generate Ticket
                </button>
              </div>

              {ticketNumbers.length > 0 ? (
                <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      android:id="@+id/ticketGrid" (5 Columns x 5 Rows)
                    </span>
                    {/* BingoChecker Status Badge */}
                    <div
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase border ${
                        checkBingoWithChecker(ticketNumbers, drawnNumbers)
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      BingoChecker: {checkBingoWithChecker(ticketNumbers, drawnNumbers) ? '🎉 BINGO HAS 5+ MATCHES!' : 'In Progress'}
                    </div>
                  </div>

                  <div id="ticketGrid" className="grid grid-cols-5 gap-2">
                    {ticketNumbers.map((num, idx) => {
                      const isDrawn = drawnNumbers.includes(num);
                      const isMarked = markedNumbers.has(num);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setMarkedNumbers((prev) => {
                              const next = new Set(prev);
                              if (next.has(num)) next.delete(num);
                              else next.add(num);
                              return next;
                            });
                          }}
                          className={`aspect-square rounded-lg font-black text-xs sm:text-sm flex items-center justify-center border transition-all cursor-pointer ${
                            isMarked || isDrawn
                              ? 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-md scale-105'
                              : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400/50'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Tap "Generate Ticket" to build a 25-number ticket via TicketViewModel.
                </p>
              )}
            </div>
          </motion.div>
        </main>
      ) : (
        /* Mode 2: Full Multi-Card Interactive Bingo Caller Arena */
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-4">
          {/* Smart Live Commentary Banner */}
          <div className="bg-slate-900/90 border border-amber-500/40 p-3 rounded-2xl flex items-center gap-3 shadow-lg">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1 overflow-hidden">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                ስማርት በቀጥታ ትንተና (Live Smart AI Commentary)
              </span>
              <p className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
                {liveCommentary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <CallerControls
                currentCall={currentCall}
                recentCalls={calledNumbers.slice(1, 6)}
                calledCount={calledNumbersSet.size}
                gameStatus={gameStatus}
                autoCallSpeed={autoCallSpeed}
                soundEnabled={soundEnabled}
                smartAutoDaub={smartAutoDaub}
                onStartAutoCall={onStartAutoCall}
                onPauseAutoCall={onPauseAutoCall}
                onCallNextNumber={onCallNextNumber}
                onResetCalls={onResetCalls}
                onSpeedChange={onSpeedChange}
                onToggleSound={onToggleSound}
                onToggleSmartAutoDaub={() => setSmartAutoDaub((prev) => !prev)}
              />
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div
                className={`grid gap-6 ${
                  cards.length === 1
                    ? 'grid-cols-1 max-w-md mx-auto'
                    : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {cards.map((card) => (
                  <BingoCardView
                    key={card.id}
                    card={card}
                    calledNumbersSet={calledNumbersSet}
                    dauberStyle={dauberStyle}
                    winningCellsSet={card.id === winningCard?.id ? winningCellsSet : undefined}
                    onCellClick={onCellClick}
                    onClaimBingo={onClaimBingo}
                  />
                ))}
              </div>

              <CalledBoardGrid
                calledNumbersSet={calledNumbersSet}
                latestCalledNumber={currentCall?.number || null}
              />
            </div>
          </div>
        </main>
      )}

      {/* Smart AI Assistant Modal */}
      <SmartAIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        cardsCount={cards.length}
      />
    </div>
  );
};

