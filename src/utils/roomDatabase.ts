import { UserEntity } from '../types';

// Room Database UserDao interface & simulation
export class UserDao {
  private STORAGE_KEY = 'room_db_users_table';

  async getUsers(): Promise<UserEntity[]> {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) {
      // Default local Room cached users
      const initialUsers: UserEntity[] = [
        {
          uid: 'uid_admin_shashemene',
          name: 'Shashemene Admin',
          email: 'manshashe89@gmail.com',
          balance: 1000.0,
        },
        {
          uid: 'uid_abebe_101',
          name: 'Abebe Bikila',
          email: 'abebe@bingo.et',
          balance: 1550.0,
        },
        {
          uid: 'uid_almaz_102',
          name: 'Almaz Ayana',
          email: 'almaz@bingo.et',
          balance: 420.5,
        },
        {
          uid: 'uid_chala_103',
          name: 'Chala Kebede',
          email: 'chala@bingo.et',
          balance: 890.0,
        },
      ];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialUsers));
      return initialUsers;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async insert(user: UserEntity): Promise<void> {
    const current = await this.getUsers();
    const index = current.findIndex((u) => u.uid === user.uid);
    if (index >= 0) {
      current[index] = user;
    } else {
      current.push(user);
    }
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(current));
  }

  async insertAll(users: UserEntity[]): Promise<void> {
    for (const u of users) {
      await this.insert(u);
    }
  }
}

// AppDatabase RoomDatabase wrapper
export class AppDatabase {
  private static instance: AppDatabase;
  private _userDao: UserDao;

  private constructor() {
    this._userDao = new UserDao();
  }

  public static getInstance(): AppDatabase {
    if (!AppDatabase.instance) {
      AppDatabase.instance = new AppDatabase();
    }
    return AppDatabase.instance;
  }

  public userDao(): UserDao {
    return this._userDao;
  }
}

// SyncRepository matching class SyncRepository(private val dao: UserDao)
export class SyncRepository {
  constructor(private dao: UserDao = AppDatabase.getInstance().userDao()) {}

  async syncUsers(users: UserEntity[]): Promise<void> {
    for (const user of users) {
      await this.dao.insert(user);
    }
  }

  async getLocalUsers(): Promise<UserEntity[]> {
    return await this.dao.getUsers();
  }
}

// NetworkUtil matching class NetworkUtil { fun isConnected(context: Context): Boolean }
export class NetworkUtil {
  private static isForcedOffline: boolean = false;

  public static isConnected(): boolean {
    if (this.isForcedOffline) return false;
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  public static setForcedOffline(offline: boolean) {
    this.isForcedOffline = offline;
  }

  public static isForcedOfflineState(): boolean {
    return this.isForcedOffline;
  }
}
