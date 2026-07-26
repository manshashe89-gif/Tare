import { useState, useEffect, useRef, useCallback } from 'react';
import {
  User,
  BingoCard,
  CalledNumber,
  WinningPattern,
  GameStatus,
  GameStats,
  DauberStyle,
  ActivityScreen,
  WalletTransaction,
  HistoryItem,
} from './types';
import { generateBingoCard, checkWinningPattern, getColumnForNumber, speakCalledNumber } from './utils/bingo';
import { SplashActivity } from './components/SplashActivity';
import { LoginActivity } from './components/LoginActivity';
import { MainActivityView } from './components/MainActivityView';
import { GameActivityView } from './components/GameActivityView';
import { WalletActivityView } from './components/WalletActivityView';
import { ProfileActivityView } from './components/ProfileActivityView';
import { EditProfileActivityView } from './components/EditProfileActivityView';
import { HistoryActivityView } from './components/HistoryActivityView';
import { AdminActivityView } from './components/AdminActivityView';
import { BottomNavigationView } from './components/BottomNavigationView';
import { WinModal } from './components/WinModal';
import { GameSettingsModal } from './components/GameSettingsModal';
import { DailyBonusModal, DAILY_BONUS_INTERVAL_MS } from './components/DailyBonusModal';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { DailyBonusState } from './types';

export default function App() {
  // Splash Screen State
  const [showSplash, setShowSplash] = useState<boolean>(true);

  // Active Android Activity Screen State
  const [currentScreen, setCurrentScreen] = useState<ActivityScreen>('splash');

  // Auth state
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bingo_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Wallet State matching WalletActivity.kt (default 1000.0)
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('bingo_balance');
    return saved ? parseFloat(saved) : 1000.0;
  });

  // Daily Login Bonus State
  const [dailyBonusState, setDailyBonusState] = useState<DailyBonusState>(() => {
    const saved = localStorage.getItem('bingo_daily_bonus');
    return saved
      ? JSON.parse(saved)
      : { lastClaimTimestamp: null, streakDays: 0, autoClaimShown: false };
  });

  const [isDailyBonusModalOpen, setIsDailyBonusModalOpen] = useState<boolean>(false);

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    const saved = localStorage.getItem('bingo_txs');
    return saved ? JSON.parse(saved) : [];
  });


  // History Activity Logs
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('bingo_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Error parsing history:', e);
      }
    }
    const defaultHistory: HistoryItem[] = [
      {
        id: 'h_1',
        title: 'Deposit +100 USD',
        detail: 'Wallet Deposit via Mobile Banking',
        type: 'wallet',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: 'h_2',
        title: 'Played Bingo',
        detail: 'Entered 5x5 Multi-Card Shashemene Arena',
        type: 'game',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: 'h_3',
        title: 'Won Reward +50 USD',
        detail: 'BINGO Claimed! Diagonal Line Win',
        type: 'game',
        timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      },
      {
        id: 'h_4',
        title: 'Withdraw -20 USD',
        detail: 'Wallet Withdrawal to Account',
        type: 'wallet',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'h_5',
        title: 'Deposit +200 USD',
        detail: 'Wallet Deposit Success',
        type: 'wallet',
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
      },
    ];
    return defaultHistory;
  });

  // Game configuration
  const [winningPattern, setWinningPattern] = useState<WinningPattern>('anyLine');
  const [cardCount, setCardCount] = useState<number>(1);
  const [dauberStyle, setDauberStyle] = useState<DauberStyle>('star');
  const [autoDaub, setAutoDaub] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [autoCallSpeed, setAutoCallSpeed] = useState<number>(3500);

  // Game state
  const [cards, setCards] = useState<BingoCard[]>([]);
  const [calledNumbers, setCalledNumbers] = useState<CalledNumber[]>([]);
  const [calledNumbersSet, setCalledNumbersSet] = useState<Set<number>>(new Set());
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');
  const [winningCard, setWinningCard] = useState<BingoCard | null>(null);
  const [winningCellsSet, setWinningCellsSet] = useState<Set<string>>(new Set());

  // UI Modals & Toast
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWinModalOpen, setIsWinModalOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // User Stats
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem('bingo_stats');
    return saved ? JSON.parse(saved) : { gamesPlayed: 0, wins: 0, totalDaubs: 0 };
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Toast helper matching Toast.makeText(this, msg, Toast.LENGTH_SHORT / LONG)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Daily Bonus Calculations
  const dailyBonusAvailable =
    !dailyBonusState.lastClaimTimestamp ||
    Date.now() - dailyBonusState.lastClaimTimestamp >= DAILY_BONUS_INTERVAL_MS;

  const nextBonusTimeRemainingMs = dailyBonusState.lastClaimTimestamp
    ? Math.max(0, DAILY_BONUS_INTERVAL_MS - (Date.now() - dailyBonusState.lastClaimTimestamp))
    : 0;

  // Handle Claiming Daily Bonus
  const handleClaimDailyBonus = (amount: number, nextStreak: number) => {
    const newBal = balance + amount;
    setBalance(newBal);
    localStorage.setItem('bingo_balance', newBal.toString());

    const tx: WalletTransaction = {
      id: 'tx_bonus_' + Date.now(),
      type: 'deposit',
      amount,
      balanceAfter: newBal,
      timestamp: new Date().toISOString(),
    };

    setTransactions((prev) => {
      const updated = [tx, ...prev];
      localStorage.setItem('bingo_txs', JSON.stringify(updated));
      return updated;
    });

    const newBonusState: DailyBonusState = {
      lastClaimTimestamp: Date.now(),
      streakDays: nextStreak,
      autoClaimShown: true,
    };
    setDailyBonusState(newBonusState);
    localStorage.setItem('bingo_daily_bonus', JSON.stringify(newBonusState));

    addHistoryItem(
      'Daily Login Bonus Claimed',
      `+$${amount} credits added (${nextStreak}-Day Streak)`,
      'wallet'
    );

    setIsDailyBonusModalOpen(false);
    showToast(`🎉 Daily Bonus Claimed! +$${amount} (${nextStreak}-Day Streak)`, 'success');
  };

  // Add History Item helper
  const addHistoryItem = useCallback((title: string, detail: string, type: 'game' | 'wallet') => {
    const newItem: HistoryItem = {
      id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title,
      detail,
      type,
      timestamp: new Date().toISOString(),
    };

    setHistoryItems((prev) => {
      const updated = [newItem, ...prev];
      localStorage.setItem('bingo_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Wallet Deposit matching WalletActivity.kt
  // balance += 100, Toast "Deposit Successful"
  const handleDeposit = () => {
    const newBal = balance + 100;
    setBalance(newBal);
    localStorage.setItem('bingo_balance', newBal.toString());

    const tx: WalletTransaction = {
      id: 'tx_' + Date.now(),
      type: 'deposit',
      amount: 100,
      balanceAfter: newBal,
      timestamp: new Date().toISOString(),
    };

    setTransactions((prev) => {
      const updated = [tx, ...prev];
      localStorage.setItem('bingo_txs', JSON.stringify(updated));
      return updated;
    });

    addHistoryItem('Deposit Successful', '+$100 added to account balance', 'wallet');
    showToast('Deposit Successful', 'success');
  };

  // Wallet Withdraw matching WalletActivity.kt
  // if (balance >= 100) balance -= 100, Toast "Withdraw Successful" else Toast "Insufficient Balance"
  const handleWithdraw = () => {
    if (balance >= 100) {
      const newBal = balance - 100;
      setBalance(newBal);
      localStorage.setItem('bingo_balance', newBal.toString());

      const tx: WalletTransaction = {
        id: 'tx_' + Date.now(),
        type: 'withdraw',
        amount: 100,
        balanceAfter: newBal,
        timestamp: new Date().toISOString(),
      };

      setTransactions((prev) => {
        const updated = [tx, ...prev];
        localStorage.setItem('bingo_txs', JSON.stringify(updated));
        return updated;
      });

      addHistoryItem('Withdraw Successful', '-$100 withdrawn from account balance', 'wallet');
      showToast('Withdraw Successful', 'success');
    } else {
      showToast('Insufficient Balance', 'error');
    }
  };

  // Edit Profile save handler matching EditProfileActivity.kt
  const handleSaveProfile = (updatedData: { name: string; phone: string; image?: string }) => {
    if (!user) return;
    const updatedUser: User = {
      ...user,
      name: updatedData.name,
      phone: updatedData.phone,
      image: updatedData.image,
    };
    setUser(updatedUser);
    localStorage.setItem('bingo_user', JSON.stringify(updatedUser));
    addHistoryItem('Profile Updated', 'Firestore user document updated', 'game');
    showToast('Profile Updated', 'success');
    setCurrentScreen('profile');
  };

  // Generate new cards
  const generateNewCards = useCallback((count: number) => {
    const newCards: BingoCard[] = [];
    for (let i = 1; i <= count; i++) {
      newCards.push(generateBingoCard(`card-${i}`, `Bingo Card #${i}`));
    }
    setCards(newCards);
  }, []);

  // Initialize new game
  const handleNewGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    generateNewCards(cardCount);
    setCalledNumbers([]);
    setCalledNumbersSet(new Set());
    setGameStatus('idle');
    setWinningCard(null);
    setWinningCellsSet(new Set());
    setIsWinModalOpen(false);

    setStats((prev) => {
      const next = { ...prev, gamesPlayed: prev.gamesPlayed + 1 };
      localStorage.setItem('bingo_stats', JSON.stringify(next));
      return next;
    });
  }, [cardCount, generateNewCards]);

  // Initial load card generation
  useEffect(() => {
    if (user && cards.length === 0) {
      handleNewGame();
    }
  }, [user, cards.length, handleNewGame]);

  // Call Next Number logic
  const handleCallNextNumber = useCallback(() => {
    if (calledNumbersSet.size >= 75) {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameStatus('ended');
      showToast('All 75 numbers have been called!', 'success');
      return;
    }

    let nextNum: number;
    do {
      nextNum = Math.floor(Math.random() * 75) + 1;
    } while (calledNumbersSet.has(nextNum));

    const col = getColumnForNumber(nextNum);
    const newCall: CalledNumber = {
      number: nextNum,
      column: col,
      timestamp: Date.now(),
    };

    setCalledNumbers((prev) => [newCall, ...prev]);
    setCalledNumbersSet((prev) => {
      const nextSet = new Set(prev);
      nextSet.add(nextNum);
      return nextSet;
    });

    if (soundEnabled) {
      speakCalledNumber(nextNum, col);
    }

    if (autoDaub) {
      setCards((prevCards) =>
        prevCards.map((card) => ({
          ...card,
          grid: card.grid.map((row) =>
            row.map((cell) =>
              cell.number === nextNum ? { ...cell, daubed: true } : cell
            )
          ),
        }))
      );
    }
  }, [calledNumbersSet, soundEnabled, autoDaub]);

  // Auto-call Interval timer
  useEffect(() => {
    if (gameStatus === 'playing') {
      timerRef.current = setInterval(() => {
        handleCallNextNumber();
      }, autoCallSpeed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, autoCallSpeed, handleCallNextNumber]);

  // Start auto call
  const handleStartAutoCall = () => {
    if (gameStatus === 'idle' && calledNumbers.length === 0) {
      handleCallNextNumber();
    }
    setGameStatus('playing');
  };

  // Pause auto call
  const handlePauseAutoCall = () => {
    setGameStatus('paused');
  };

  // Cell click / manual daub
  const handleCellClick = (cardId: string, row: number, col: number) => {
    setCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id !== cardId) return card;
        const newGrid = card.grid.map((r, rIdx) =>
          r.map((cell, cIdx) => {
            if (rIdx === row && cIdx === col) {
              const nextDaubed = !cell.daubed;
              if (nextDaubed) {
                setStats((prev) => {
                  const updated = { ...prev, totalDaubs: prev.totalDaubs + 1 };
                  localStorage.setItem('bingo_stats', JSON.stringify(updated));
                  return updated;
                });
              }
              return { ...cell, daubed: nextDaubed };
            }
            return cell;
          })
        );
        return { ...card, grid: newGrid };
      })
    );
  };

  // Claim BINGO verification
  const handleClaimBingo = (card: BingoCard) => {
    const result = checkWinningPattern(card, winningPattern, calledNumbersSet);

    if (result.hasWon) {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameStatus('won');
      setWinningCard(card);

      const cellKeys = new Set(result.winningCells.map((c) => `${c.row}-${c.col}`));
      setWinningCellsSet(cellKeys);

      setIsWinModalOpen(true);

      setStats((prev) => {
        const next = { ...prev, wins: prev.wins + 1 };
        localStorage.setItem('bingo_stats', JSON.stringify(next));
        return next;
      });

      addHistoryItem('BINGO Victory!', `Claimed winning pattern on ${card.title}`, 'game');
    } else {
      showToast('No BINGO pattern matched yet! Keep daubing numbers.', 'error');
    }
  };

  // Auth Handlers
  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('bingo_user', JSON.stringify(loggedInUser));
    setCurrentScreen('main');
    handleNewGame();
  };

  const handleSignOut = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setUser(null);
    localStorage.removeItem('bingo_user');
    setCurrentScreen('main');
  };

  // Auto prompt daily bonus modal if available when user is logged in & splash is done
  useEffect(() => {
    if (!showSplash && user && dailyBonusAvailable && !dailyBonusState.autoClaimShown) {
      setIsDailyBonusModalOpen(true);
    }
  }, [showSplash, user, dailyBonusAvailable, dailyBonusState.autoClaimShown]);

  // Handle Splash Finish matching SplashActivity.kt logic
  const handleSplashFinish = (targetActivity: 'login' | 'admin' | 'main') => {
    setShowSplash(false);
    if (targetActivity === 'admin') {
      setCurrentScreen('admin');
    } else if (targetActivity === 'main') {
      setCurrentScreen('main');
    } else {
      setCurrentScreen('main');
    }
  };

  // 1. Splash Activity Screen
  if (showSplash) {
    return <SplashActivity user={user} onFinish={handleSplashFinish} />;
  }

  // 2. Unauthenticated Login/Register Screen
  if (!user) {
    return <LoginActivity onLoginSuccess={handleLoginSuccess} />;
  }

  // Render current screen based on navigation
  const renderCurrentActivityScreen = () => {
    switch (currentScreen) {
      case 'main':
        return (
          <MainActivityView
            user={user}
            balance={balance}
            dailyBonusAvailable={dailyBonusAvailable}
            dailyBonusStreak={dailyBonusState.streakDays}
            nextBonusTimeRemainingMs={nextBonusTimeRemainingMs}
            onOpenDailyBonus={() => setIsDailyBonusModalOpen(true)}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onSignOut={handleSignOut}
          />
        );

      case 'wallet':
        return (
          <WalletActivityView
            balance={balance}
            transactions={transactions}
            onDeposit={handleDeposit}
            onWithdraw={handleWithdraw}
            onBack={() => setCurrentScreen('main')}
          />
        );

      case 'profile':
        return (
          <ProfileActivityView
            user={user}
            onEditProfile={() => setCurrentScreen('edit_profile')}
            onBack={() => setCurrentScreen('main')}
          />
        );

      case 'edit_profile':
        return (
          <EditProfileActivityView
            user={user}
            onSaveProfile={handleSaveProfile}
            onBack={() => setCurrentScreen('profile')}
          />
        );

      case 'history':
        return (
          <HistoryActivityView
            historyItems={historyItems}
            onBack={() => setCurrentScreen('main')}
          />
        );

      case 'admin':
        return (
          <AdminActivityView
            user={user}
            onBack={() => setCurrentScreen('main')}
            onAddHistoryItem={addHistoryItem}
          />
        );

      case 'game':
        return (
          <GameActivityView
            user={user}
            cards={cards}
            calledNumbers={calledNumbers}
            calledNumbersSet={calledNumbersSet}
            gameStatus={gameStatus}
            autoCallSpeed={autoCallSpeed}
            soundEnabled={soundEnabled}
            dauberStyle={dauberStyle}
            winningCard={winningCard}
            winningCellsSet={winningCellsSet}
            winningPattern={winningPattern}
            onStartAutoCall={handleStartAutoCall}
            onPauseAutoCall={handlePauseAutoCall}
            onCallNextNumber={handleCallNextNumber}
            onResetCalls={handleNewGame}
            onSpeedChange={setAutoCallSpeed}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            onCellClick={handleCellClick}
            onClaimBingo={handleClaimBingo}
            onBackToMain={() => setCurrentScreen('main')}
            onAddHistoryItem={addHistoryItem}
          />
        );

      default:
        return (
          <MainActivityView
            user={user}
            balance={balance}
            dailyBonusAvailable={dailyBonusAvailable}
            dailyBonusStreak={dailyBonusState.streakDays}
            nextBonusTimeRemainingMs={nextBonusTimeRemainingMs}
            onOpenDailyBonus={() => setIsDailyBonusModalOpen(true)}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onSignOut={handleSignOut}
          />
        );
    }
  };

  return (
    <>
      {renderCurrentActivityScreen()}

      <BottomNavigationView
        currentScreen={currentScreen}
        onNavigate={(screen) => setCurrentScreen(screen)}
      />

      {/* Global Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 px-6 py-3.5 rounded-none border-l-4 shadow-2xl flex items-center gap-3 z-50 text-xs uppercase font-black tracking-wider ${
            toast.type === 'success'
              ? 'bg-slate-900 border-emerald-500 text-emerald-300'
              : 'bg-slate-900 border-rose-500 text-rose-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Modals */}
      <DailyBonusModal
        isOpen={isDailyBonusModalOpen}
        streakDays={dailyBonusState.streakDays}
        lastClaimTimestamp={dailyBonusState.lastClaimTimestamp}
        onClaim={handleClaimDailyBonus}
        onClose={() => setIsDailyBonusModalOpen(false)}
      />

      <WinModal
        isOpen={isWinModalOpen}
        winningCard={winningCard}
        pattern={winningPattern}
        onPlayAgain={handleNewGame}
        onClose={() => setIsWinModalOpen(false)}
      />


      <GameSettingsModal
        isOpen={isSettingsOpen}
        winningPattern={winningPattern}
        cardCount={cardCount}
        dauberStyle={dauberStyle}
        autoDaub={autoDaub}
        onClose={() => setIsSettingsOpen(false)}
        onUpdatePattern={setWinningPattern}
        onUpdateCardCount={(count) => {
          setCardCount(count);
          generateNewCards(count);
        }}
        onUpdateDauberStyle={setDauberStyle}
        onToggleAutoDaub={setAutoDaub}
      />
    </>
  );
}
