import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Transaction, WithdrawRequest, UserEntity } from '../types';
import { SyncRepository, NetworkUtil, AppDatabase } from '../utils/roomDatabase';
import {
  ArrowLeft,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Gamepad2,
  CheckCircle2,
  XCircle,
  Search,
  ShieldCheck,
  RefreshCw,
  Coins,
  CreditCard,
  Bell,
  Send,
  Smartphone,
  Sparkles,
  FileCode,
  Zap,
  Wifi,
  WifiOff,
  Database,
  HardDrive,
} from 'lucide-react';

interface DepositRequest {
  id: string;
  uid: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface GameRecord {
  gameId: string;
  drawnNumbers: number[];
  winner: string | null;
  prize: number;
  status: 'active' | 'completed';
}

interface AdminActivityViewProps {
  user: User;
  onBack: () => void;
  onAddHistoryItem: (title: string, detail: string, type: 'game' | 'wallet') => void;
}

export const AdminActivityView: React.FC<AdminActivityViewProps> = ({
  user,
  onBack,
  onAddHistoryItem,
}) => {
  // Navigation active screen inside AdminActivity
  const [activeAdminSubScreen, setActiveAdminSubScreen] = useState<
    'menu' | 'users' | 'deposits' | 'withdraws' | 'games' | 'security'
  >('menu');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  // AdminRepository & AdminViewModel state matching Kotlin
  const [usersList, setUsersList] = useState<User[]>([
    {
      uid: user.uid,
      name: user.name || user.displayName || 'Current User',
      email: user.email,
      phone: user.phone || '+251 911 234 567',
      balance: user.balance ?? 1000.0,
      role: user.role || 'admin',
      fcmToken: 'fcm_tok_shashemene_admin_7781',
      createdAt: user.createdAt,
    },
    {
      uid: 'uid_abebe_101',
      name: 'Abebe Bikila',
      email: 'abebe@bingo.et',
      phone: '+251 912 345 678',
      balance: 1550.0,
      role: 'user',
      fcmToken: 'fcm_tok_abebe_9812738',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      uid: 'uid_almaz_102',
      name: 'Almaz Ayana',
      email: 'almaz@bingo.et',
      phone: '+251 911 987 654',
      balance: 420.5,
      role: 'user',
      fcmToken: 'fcm_tok_almaz_1209384',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      uid: 'uid_chala_103',
      name: 'Chala Kebede',
      email: 'chala@bingo.et',
      phone: '+251 922 111 222',
      balance: 890.0,
      role: 'user',
      fcmToken: 'fcm_tok_chala_5548920',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ]);

  // FirebaseMessagingService (NotificationService) state
  const [activeFcmNotification, setActiveFcmNotification] = useState<{
    title: string;
    body: string;
    channelId: string;
  } | null>(null);

  const [customFcmTitle, setCustomFcmTitle] = useState('');
  const [customFcmBody, setCustomFcmBody] = useState('');

  const handleSendFcmNotification = (title: string, body: string) => {
    setActiveFcmNotification({
      title,
      body,
      channelId: 'bingo',
    });

    onAddHistoryItem(
      'NotificationService (FCM)',
      `Dispatched RemoteMessage to channel 'bingo' (IMPORTANCE_HIGH): ${title} - ${body}`,
      'game'
    );

    setTimeout(() => {
      setActiveFcmNotification(null);
    }, 6000);
  };

  // DepositRequests state matching deposit_requests collection
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([
    {
      id: 'req_dep_1001',
      uid: user.uid,
      amount: 250.0,
      status: 'Pending',
    },
    {
      id: 'req_dep_1002',
      uid: 'uid_abebe_101',
      amount: 500.0,
      status: 'Approved',
    },
    {
      id: 'req_dep_1003',
      uid: 'uid_almaz_102',
      amount: 150.0,
      status: 'Pending',
    },
  ]);

  // WithdrawRequests state matching withdraw_requests collection (WithdrawRepository, WithdrawViewModel)
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>([
    {
      id: 'req_wd_2001',
      uid: 'uid_almaz_102',
      amount: 100.0,
      accountName: 'Almaz Ayana',
      accountNumber: 'CBE 1000123456789',
      status: 'Pending',
      createdAt: Date.now() - 3600000 * 1,
    },
    {
      id: 'req_wd_2002',
      uid: 'uid_chala_103',
      amount: 150.0,
      accountName: 'Chala Kebede',
      accountNumber: 'Telebirr +251922111222',
      status: 'Approved',
      createdAt: Date.now() - 3600000 * 8,
    },
    {
      id: 'req_wd_2003',
      uid: user.uid,
      amount: 200.0,
      accountName: user.name || 'Current User',
      accountNumber: 'BOA 2000987654321',
      status: 'Pending',
      createdAt: Date.now() - 3600000 * 0.5,
    },
  ]);

  // WithdrawViewModel.loadRequests() simulation (queries withdraw_requests where status == "Pending")
  const handleLoadWithdrawRequests = () => {
    onAddHistoryItem(
      'WithdrawViewModel.loadRequests()',
      'Queried withdraw_requests collection (where status == "Pending") via WithdrawRepository',
      'wallet'
    );
  };

  // WithdrawApprovalRepository.approve(requestId)
  const handleApproveWithdrawRequest = (requestId: string) => {
    setWithdrawRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Approved' } : r))
    );
    onAddHistoryItem(
      'WithdrawApprovalRepository.approve()',
      `Updated withdraw_requests/${requestId} document status = 'Approved'`,
      'wallet'
    );
  };

  // WithdrawApprovalRepository.reject(requestId)
  const handleRejectWithdrawRequest = (requestId: string) => {
    setWithdrawRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Rejected' } : r))
    );
    onAddHistoryItem(
      'WithdrawApprovalRepository.reject()',
      `Updated withdraw_requests/${requestId} document status = 'Rejected'`,
      'wallet'
    );
  };

  // Admin Transactions matching transactions collection
  const [transactionsList, setTransactionsList] = useState<Transaction[]>([
    {
      id: 'tx_wd_2001',
      uid: 'uid_almaz_102',
      type: 'Withdraw',
      amount: 100.0,
      status: 'Pending',
      date: Date.now() - 3600000 * 1,
    },
    {
      id: 'tx_wd_2002',
      uid: 'uid_chala_103',
      type: 'Withdraw',
      amount: 150.0,
      status: 'Completed',
      date: Date.now() - 3600000 * 8,
    },
  ]);

  // Admin Games matching games collection
  const [gamesList, setGamesList] = useState<GameRecord[]>([
    {
      gameId: 'game_shashemene_001',
      drawnNumbers: [12, 35, 48, 62, 7, 19, 54],
      winner: user.email,
      prize: 500.0,
      status: 'completed',
    },
    {
      gameId: 'game_shashemene_002',
      drawnNumbers: [3, 21, 40, 58, 69],
      winner: null,
      prize: 1000.0,
      status: 'active',
    },
  ]);

  // NetworkUtil & SyncRepository Room Database State
  const [isOnline, setIsOnline] = useState<boolean>(!NetworkUtil.isForcedOfflineState());
  const [dataDataSource, setDataDataSource] = useState<'Firestore -> Room DB' | 'Room DB (Offline)'>(
    'Firestore -> Room DB'
  );
  const [roomCachedUsers, setRoomCachedUsers] = useState<UserEntity[]>([]);

  const toggleNetworkStatus = () => {
    const nextOffline = isOnline; // if currently online, next is offline
    NetworkUtil.setForcedOffline(nextOffline);
    setIsOnline(!nextOffline);
    if (nextOffline) {
      setDataDataSource('Room DB (Offline)');
      onAddHistoryItem(
        'NetworkUtil.isConnected()',
        'Switched to Internet OFF (Offline Mode) - Reading exclusively from Room Database',
        'game'
      );
    } else {
      setDataDataSource('Firestore -> Room DB');
      onAddHistoryItem(
        'NetworkUtil.isConnected()',
        'Switched to Internet ON - Syncing Firestore -> Room Database -> UI',
        'game'
      );
    }
  };

  // SyncRepository instance
  const syncRepo = new SyncRepository();

  // AdminViewModel.loadUsers() simulation with Room Database Sync
  const handleLoadUsers = async () => {
    if (NetworkUtil.isConnected()) {
      // Internet ON: Firebase Firestore -> SyncUsers -> Room Database -> UI
      const entitiesToSync: UserEntity[] = usersList.map((u) => ({
        uid: u.uid,
        name: u.name || u.displayName || 'Bingo Player',
        email: u.email,
        balance: u.balance ?? 0,
      }));
      await syncRepo.syncUsers(entitiesToSync);
      const cached = await syncRepo.getLocalUsers();
      setRoomCachedUsers(cached);
      setDataDataSource('Firestore -> Room DB');

      onAddHistoryItem(
        'SyncRepository.syncUsers() [Internet ON]',
        'Synced Firestore users collection into Room Database (users table) -> UI',
        'wallet'
      );
    } else {
      // Internet OFF: Room Database -> UI
      const cached = await syncRepo.getLocalUsers();
      setRoomCachedUsers(cached);
      setDataDataSource('Room DB (Offline)');

      onAddHistoryItem(
        'RoomDatabase.userDao() [Internet OFF]',
        'Offline Mode: Direct Room Database query (UserDao.getUsers)',
        'wallet'
      );
    }
  };

  useEffect(() => {
    handleLoadUsers();
  }, [isOnline]);

  // DepositRepository.approve(request) transaction
  const handleApproveDepositRequest = (req: DepositRequest) => {
    // 1. Transaction: update user balance
    setUsersList((prev) =>
      prev.map((u) =>
        u.uid === req.uid ? { ...u, balance: (u.balance ?? 0) + req.amount } : u
      )
    );

    // 2. Transaction: update deposit_requests document status = "Approved"
    setDepositRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Approved' } : r))
    );

    onAddHistoryItem(
      'DepositRepository.approve()',
      `Firestore Transaction: Added $${req.amount} to user ${req.uid} and set status='Approved' on request ${req.id}`,
      'wallet'
    );
  };

  // Approve Transaction Action
  const handleApproveTransaction = (txId: string) => {
    setTransactionsList((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: 'Completed' } : t))
    );
    onAddHistoryItem(
      'Admin Transaction Approved',
      `Approved request ${txId} in Firestore transactions collection`,
      'wallet'
    );
  };

  // Reject Transaction Action
  const handleRejectTransaction = (txId: string) => {
    setTransactionsList((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: 'Rejected' } : t))
    );
    onAddHistoryItem(
      'Admin Transaction Rejected',
      `Rejected request ${txId} in Firestore transactions collection`,
      'wallet'
    );
  };

  // DashboardStats computation
  const dashboardStats = {
    totalUsers: usersList.length,
    activeGames: gamesList.filter((g) => g.status === 'active').length,
    totalDeposits: depositRequests
      .filter((r) => r.status === 'Approved')
      .reduce((sum, r) => sum + r.amount, 0),
    totalWithdraws: withdrawRequests
      .filter((r) => r.status === 'Approved')
      .reduce((sum, r) => sum + r.amount, 0),
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col font-sans relative pb-20">
      {/* FCM RemoteMessage Active Toast / Notification Banner */}
      <AnimatePresence>
        {activeFcmNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] bg-slate-900 border-2 border-yellow-400 shadow-2xl rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-yellow-400/20 text-yellow-400 border border-yellow-400/40 flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="flex-1 overflow-hidden text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-400/30">
                  FCM Channel: {activeFcmNotification.channelId}
                </span>
                <button
                  onClick={() => setActiveFcmNotification(null)}
                  className="text-slate-400 hover:text-white p-1 text-xs"
                >
                  ✕
                </button>
              </div>
              <h4 className="font-black text-sm text-white mt-1">
                {activeFcmNotification.title}
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                {activeFcmNotification.body}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <button
          onClick={() => {
            if (activeAdminSubScreen === 'menu') {
              onBack();
            } else {
              setActiveAdminSubScreen('menu');
            }
          }}
          className="flex items-center gap-2 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {activeAdminSubScreen === 'menu' ? 'Back to Main' : 'Admin Menu'}
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-yellow-400" />
          <span className="text-xs font-black uppercase tracking-[0.2em] text-yellow-400">
            AdminActivity
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6">
        {/* Main Admin Menu Layout matching activity_admin.xml */}
        {activeAdminSubScreen === 'menu' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* DashboardStats MaterialCardView Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Total Users MaterialCardView */}
              <div className="p-4 bg-slate-800/90 border-2 border-slate-700/80 rounded-2xl text-center space-y-1 shadow-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Total Users
                </span>
                <span id="totalUsers" className="text-2xl font-black text-indigo-400 font-mono block">
                  {dashboardStats.totalUsers}
                </span>
              </div>

              {/* Active Games MaterialCardView */}
              <div className="p-4 bg-slate-800/90 border-2 border-slate-700/80 rounded-2xl text-center space-y-1 shadow-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Active Games
                </span>
                <span id="activeGames" className="text-2xl font-black text-amber-400 font-mono block">
                  {dashboardStats.activeGames}
                </span>
              </div>

              {/* Total Deposits MaterialCardView */}
              <div className="p-4 bg-slate-800/90 border-2 border-slate-700/80 rounded-2xl text-center space-y-1 shadow-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Total Deposits
                </span>
                <span id="totalDeposits" className="text-xl font-black text-emerald-400 font-mono block">
                  ${dashboardStats.totalDeposits.toFixed(2)}
                </span>
              </div>

              {/* Total Withdraws MaterialCardView */}
              <div className="p-4 bg-slate-800/90 border-2 border-slate-700/80 rounded-2xl text-center space-y-1 shadow-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Total Withdraws
                </span>
                <span id="totalWithdraws" className="text-xl font-black text-rose-400 font-mono block">
                  ${dashboardStats.totalWithdraws.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="border-b border-slate-700/80 pb-4">
                <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                  Admin Panel Control Center
                </h2>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">
                  Firestore Collections: users, deposit_requests, withdraw_requests, games
                </p>
              </div>

              {/* XML Layout Buttons matching activity_admin.xml */}
              <div className="space-y-4">
                {/* Button android:id="@+id/usersBtn" */}
                <button
                  id="usersBtn"
                  onClick={() => {
                    handleLoadUsers();
                    setActiveAdminSubScreen('users');
                  }}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-400/80 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-base font-black text-white uppercase tracking-tight block">
                        Users
                      </span>
                      <span className="text-xs text-slate-400">
                        View and manage registered Firestore users ({usersList.length} users)
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 font-bold text-xs rounded-lg uppercase tracking-widest border border-indigo-500/30">
                    UsersActivity
                  </span>
                </button>

                {/* Button android:id="@+id/depositBtn" */}
                <button
                  id="depositBtn"
                  onClick={() => setActiveAdminSubScreen('deposits')}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-400/80 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ArrowDownCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-base font-black text-white uppercase tracking-tight block">
                        Deposit Requests
                      </span>
                      <span className="text-xs text-slate-400">
                        Approve or reject incoming deposit transactions
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 font-bold text-xs rounded-lg uppercase tracking-widest border border-emerald-500/30">
                    DepositRequestsActivity
                  </span>
                </button>

                {/* Button android:id="@+id/withdrawBtn" */}
                <button
                  id="withdrawBtn"
                  onClick={() => setActiveAdminSubScreen('withdraws')}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-400/80 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ArrowUpCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-base font-black text-white uppercase tracking-tight block">
                        Withdraw Requests
                      </span>
                      <span className="text-xs text-slate-400">
                        Process user payout withdrawal requests
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-rose-500/20 text-rose-300 font-bold text-xs rounded-lg uppercase tracking-widest border border-rose-500/30">
                    WithdrawRequestsActivity
                  </span>
                </button>

                {/* Button android:id="@+id/gamesBtn" */}
                <button
                  id="gamesBtn"
                  onClick={() => setActiveAdminSubScreen('games')}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-400/80 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Gamepad2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-base font-black text-white uppercase tracking-tight block">
                        Games
                      </span>
                      <span className="text-xs text-slate-400">
                        Monitor active bingo sessions and winner prizes
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 font-bold text-xs rounded-lg uppercase tracking-widest border border-amber-500/30">
                    GamesActivity
                  </span>
                </button>

                {/* Button android:id="@+id/securityBtn" */}
                <button
                  id="securityBtn"
                  onClick={() => setActiveAdminSubScreen('security')}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-400/80 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-base font-black text-white uppercase tracking-tight block">
                        Security Rules & Cloud Functions
                      </span>
                      <span className="text-xs text-slate-400">
                        Firestore rules, Storage rules, depositApproved trigger & Production checklist
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 font-bold text-xs rounded-lg uppercase tracking-widest border border-cyan-500/30">
                    SecurityActivity
                  </span>
                </button>
              </div>

              {/* FCM NotificationService Broadcaster */}
              <div className="mt-8 pt-6 border-t border-slate-700/80 space-y-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-yellow-400" />
                  <h3 className="text-lg font-black uppercase text-white tracking-tight">
                    NotificationService (FCM Channel: "bingo")
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  Broadcast Firebase Messaging push notifications to user <code className="text-yellow-400">fcmToken</code> devices using high-importance channel.
                </p>

                {/* Quick Presets matching Android prompt */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      handleSendFcmNotification(
                        '🎉 Congratulations!',
                        "You won today's Bingo game."
                      )
                    }
                    className="p-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-yellow-400/60 rounded-xl text-left text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-black text-yellow-400 block">🎉 Win Announcement</span>
                    <span className="text-slate-400 text-[11px]">You won today's Bingo game.</span>
                  </button>

                  <button
                    onClick={() =>
                      handleSendFcmNotification(
                        '💰 Deposit Approved',
                        'Your wallet has been updated.'
                      )
                    }
                    className="p-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-emerald-400/60 rounded-xl text-left text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-black text-emerald-400 block">💰 Deposit Approved</span>
                    <span className="text-slate-400 text-[11px]">Your wallet has been updated.</span>
                  </button>

                  <button
                    onClick={() =>
                      handleSendFcmNotification(
                        '💸 Withdraw Approved',
                        'Funds are on the way.'
                      )
                    }
                    className="p-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-rose-400/60 rounded-xl text-left text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-black text-rose-400 block">💸 Withdraw Approved</span>
                    <span className="text-slate-400 text-[11px]">Funds are on the way.</span>
                  </button>

                  <button
                    onClick={() =>
                      handleSendFcmNotification(
                        '🎮 New Bingo Round Started',
                        'Join now!'
                      )
                    }
                    className="p-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-amber-400/60 rounded-xl text-left text-xs transition-colors cursor-pointer"
                  >
                    <span className="font-black text-amber-400 block">🎮 New Round Alert</span>
                    <span className="text-slate-400 text-[11px]">Join now!</span>
                  </button>
                </div>

                {/* Custom FCM form */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-3">
                  <span className="text-xs font-black uppercase text-slate-300 tracking-wider block">
                    Custom Notification
                  </span>
                  <input
                    type="text"
                    placeholder="Notification Title (e.g. Special Weekend Jackpot)"
                    value={customFcmTitle}
                    onChange={(e) => setCustomFcmTitle(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400"
                  />
                  <input
                    type="text"
                    placeholder="Notification Body (e.g. Double prize pool is active!)"
                    value={customFcmBody}
                    onChange={(e) => setCustomFcmBody(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400"
                  />
                  <button
                    onClick={() => {
                      if (customFcmTitle && customFcmBody) {
                        handleSendFcmNotification(customFcmTitle, customFcmBody);
                        setCustomFcmTitle('');
                        setCustomFcmBody('');
                      }
                    }}
                    disabled={!customFcmTitle || !customFcmBody}
                    className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Dispatch FCM Broadcast
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* UsersActivity Sub View matching activity_users.xml & item_user.xml */}
        {activeAdminSubScreen === 'users' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
              <div>
                <span className="text-[10px] font-black text-yellow-400 uppercase tracking-widest block">
                  AdminRepository & AdminViewModel
                </span>
                <h3 className="text-xl font-black uppercase text-white tracking-tight">
                  UsersActivity
                </h3>
              </div>
              <button
                onClick={handleLoadUsers}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-xs font-bold text-yellow-400 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload Users
              </button>
            </div>

            {/* Room Database & NetworkUtil Sync Control Banner */}
            <div className="bg-slate-900/90 p-4 rounded-xl border-2 border-indigo-500/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-400" />
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-white block">
                      Room Database Sync & Offline Engine
                    </span>
                    <span className="text-[10px] text-slate-400">
                      SyncRepository &bull; UserDao &bull; UserEntity Table
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleNetworkStatus}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      isOnline
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/50 hover:bg-rose-500/30'
                    }`}
                    title="Simulate NetworkUtil.isConnected()"
                  >
                    {isOnline ? (
                      <>
                        <Wifi className="w-4 h-4 text-emerald-400" />
                        Internet ON
                      </>
                    ) : (
                      <>
                        <WifiOff className="w-4 h-4 text-rose-400" />
                        Internet OFF
                      </>
                    )}
                  </button>

                  <span className="text-[10px] font-mono font-bold bg-slate-800 text-yellow-400 border border-slate-700 px-2.5 py-1 rounded-lg">
                    Data Source: {dataDataSource}
                  </span>
                </div>
              </div>

              {/* Data Sync Flow Visualization */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1">
                {isOnline ? (
                  <div className="flex flex-wrap items-center gap-2 text-emerald-400 font-bold">
                    <span className="bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                      Internet ON
                    </span>
                    <span>&rarr;</span>
                    <span className="bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded">
                      Firebase Firestore
                    </span>
                    <span>&rarr;</span>
                    <span className="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded">
                      Room Database (SyncRepository)
                    </span>
                    <span>&rarr;</span>
                    <span className="bg-slate-800 text-white border border-slate-700 px-2 py-0.5 rounded">
                      UI ({roomCachedUsers.length} Users Cached)
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-rose-400 font-bold">
                    <span className="bg-rose-950 border border-rose-800 px-2 py-0.5 rounded">
                      Internet OFF
                    </span>
                    <span>&rarr;</span>
                    <span className="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded">
                      Room Database (UserDao.getUsers)
                    </span>
                    <span>&rarr;</span>
                    <span className="bg-slate-800 text-white border border-slate-700 px-2 py-0.5 rounded">
                      UI ({roomCachedUsers.length} Offline Users Served)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search user by name, email, or UID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 pl-9 pr-4 py-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 transition-colors"
              />
            </div>

            {/* RecyclerView android:id="@+id/recyclerUsers" */}
            <div id="recyclerUsers" className="space-y-3">
              {usersList
                .filter(
                  (u) =>
                    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                    u.uid.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((u) => (
                  /* com.google.android.material.card.MaterialCardView item_user.xml */
                  <div
                    key={u.uid}
                    className="p-4 bg-slate-900/90 border-2 border-slate-700 hover:border-slate-600 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1 text-left">
                      {/* TextView android:id="@+id/txtName" */}
                      <div className="flex items-center gap-2">
                        <span id="txtName" className="font-bold text-lg text-white block">
                          {u.name || u.displayName}
                        </span>
                        <span className="text-[10px] font-mono text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-400/30">
                          {u.uid}
                        </span>
                      </div>
                      {/* TextView android:id="@+id/txtEmail" */}
                      <span id="txtEmail" className="text-sm text-slate-400 block">
                        {u.email}
                      </span>
                      {u.fcmToken && (
                        <span className="text-[10px] font-mono text-yellow-400/80 block">
                          fcmToken: {u.fcmToken}
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Balance
                      </span>
                      {/* TextView android:id="@+id/txtBalance" */}
                      <span id="txtBalance" className="text-base font-black text-emerald-400 font-mono">
                        ${(u.balance ?? 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {/* DepositRequestsActivity Sub View matching deposit_requests collection & DepositRepository.approve() */}
        {activeAdminSubScreen === 'deposits' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-6"
          >
            <div className="border-b border-slate-700/80 pb-4">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">
                Firestore deposit_requests collection & DepositRepository
              </span>
              <h3 className="text-xl font-black uppercase text-white tracking-tight">
                DepositRequestsActivity
              </h3>
            </div>

            <div className="space-y-3">
              {depositRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-base text-emerald-400">
                        +${req.amount.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">({req.id})</span>
                    </div>
                    <p className="text-xs text-slate-300">User UID: {req.uid}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        req.status === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : req.status === 'Rejected'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {req.status}
                    </span>

                    {req.status === 'Pending' && (
                      <button
                        onClick={() => handleApproveDepositRequest(req)}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
                        title="DepositRepository.approve(request)"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve Deposit
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* WithdrawRequestsActivity Sub View matching withdraw_requests collection, WithdrawRepository, WithdrawApprovalRepository & WithdrawViewModel */}
        {activeAdminSubScreen === 'withdraws' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
              <div>
                <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block">
                  Firestore withdraw_requests collection & WithdrawApprovalRepository
                </span>
                <h3 className="text-xl font-black uppercase text-white tracking-tight">
                  WithdrawRequestsActivity
                </h3>
              </div>

              <button
                onClick={handleLoadWithdrawRequests}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                title="WithdrawViewModel.loadRequests()"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Query Pending
              </button>
            </div>

            <div className="space-y-3">
              {withdrawRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-base text-rose-400">
                        -${req.amount.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">({req.id})</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-300">
                      <span className="font-bold text-white flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                        {req.accountName}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px] bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                        {req.accountNumber}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500">
                      UID: {req.uid} &bull; Created: {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        req.status === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : req.status === 'Rejected'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {req.status}
                    </span>

                    {req.status === 'Pending' && (
                      <div className="flex items-center gap-1.5 ml-2">
                        <button
                          onClick={() => handleApproveWithdrawRequest(req.id)}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-md"
                          title="WithdrawApprovalRepository.approve(requestId)"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectWithdrawRequest(req.id)}
                          className="px-3 py-1.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-md"
                          title="WithdrawApprovalRepository.reject(requestId)"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* GamesActivity Sub View */}
        {activeAdminSubScreen === 'games' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-6"
          >
            <div className="border-b border-slate-700/80 pb-4">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">
                Firestore games collection
              </span>
              <h3 className="text-xl font-black uppercase text-white tracking-tight">
                GamesActivity
              </h3>
            </div>

            <div className="space-y-4">
              {gamesList.map((g) => (
                <div
                  key={g.gameId}
                  className="p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-mono text-xs font-bold text-yellow-400">
                      {g.gameId}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        g.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {g.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Drawn Numbers ({g.drawnNumbers.length}):
                      </span>
                      <p className="font-mono font-bold text-slate-200 mt-1">
                        {g.drawnNumbers.join(', ')}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Winner / Prize:
                      </span>
                      <p className="font-bold text-amber-300 mt-1 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {g.winner ? `${g.winner} ($${g.prize})` : 'No Winner Yet'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Security Rules & Cloud Functions Sub View */}
        {activeAdminSubScreen === 'security' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-6"
          >
            <div className="border-b border-slate-700/80 pb-4">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block">
                Security & Cloud Architecture
              </span>
              <h3 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                Security Rules & Cloud Functions
              </h3>
            </div>

            {/* Production Readiness Checklist */}
            <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-700/80 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-yellow-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Production App Verification Checklist
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-bold text-slate-200">
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Firebase Auth
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Firestore DB
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Firebase Storage
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Push Notifications
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> MVVM Pattern
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Material 3 UI
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Login & Register
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Wallet System
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Deposit / Withdraw
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Bingo Engine
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Admin Dashboard
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Game Reports
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Offline Database
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Dark Mode
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Multi-language
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Security Rules
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Cloud Functions
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Play Store Build
                </span>
              </div>
            </div>

            {/* firestore.rules display */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4" />
                  firestore.rules
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  Firestore Security Rules
                </span>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, update: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null;
    }
    match /transactions/{transactionId} {
      allow read: if request.auth != null;
      allow write: if false;
    }
    match /deposit_requests/{requestId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if false;
    }
    match /withdraw_requests/{requestId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if false;
    }
  }
}`}
              </pre>
            </div>

            {/* Cloud Function depositApproved display */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-yellow-400 flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  functions/index.js (depositApproved)
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  v2 Firestore Trigger
                </span>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
{`const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

admin.initializeApp();

exports.depositApproved = onDocumentCreated(
  "deposit_requests/{requestId}",
  async (event) => {
    const data = event.data.data();
    if (data.status !== "Approved") return;

    const userRef = admin.firestore().collection("users").doc(data.uid);

    await admin.firestore().runTransaction(async (tx) => {
      const user = await tx.get(userRef);
      const balance = user.data().balance || 0;
      tx.update(userRef, {
        balance: balance + data.amount
      });
    });
  }
);`}
              </pre>
            </div>

            {/* storage.rules display */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4" />
                  storage.rules
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  Firebase Storage Rules
                </span>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
{`rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profileImages/{userId}/{allPaths=**} {
      allow read;
      allow write: if request.auth.uid == userId;
    }
  }
}`}
              </pre>
            </div>

            {/* proguard-rules.pro display */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4" />
                  proguard-rules.pro
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  ProGuard / R8 Obfuscation Rules
                </span>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
{`# Keep Firebase
-keep class com.google.firebase.** { *; }

# Keep Kotlin Metadata
-keep class kotlin.Metadata { *; }

# Keep Hilt
-keep class dagger.hilt.** { *; }

# Keep Room
-keep class androidx.room.** { *; }

-dontwarn javax.annotation.**`}
              </pre>
            </div>

            {/* Release Signing Config build.gradle display */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  app/build.gradle (Release Signing & Crashlytics)
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  Play Store Production Build
                </span>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
{`android {
  defaultConfig {
    versionCode 1
    versionName "1.0.0"
  }
  signingConfigs {
    release {
      storeFile file("keystore.jks")
      storePassword "******"
      keyAlias "bingo"
      keyPassword "******"
    }
  }
  buildTypes {
    release {
      minifyEnabled true
      shrinkResources true
      signingConfig signingConfigs.release
      proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
  }
}

dependencies {
  implementation "com.google.firebase:firebase-crashlytics"
}`}
              </pre>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};
