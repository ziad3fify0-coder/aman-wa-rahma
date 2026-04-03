export type UserRole = 'student' | 'parent';

export interface User {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
  loginMethod: 'google' | 'phone' | 'manual';
}

export type PostType = 'complaint' | 'suggestion';

export interface Post {
  id: string;
  title: string;
  description: string;
  type: PostType;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
}

export interface AppSettings {
  darkMode: boolean;
  language: 'ar' | 'en';
}

const KEYS = {
  USERS: 'awrc_users',
  CURRENT_USER: 'awrc_current_user',
  POSTS: 'awrc_posts',
  SETTINGS: 'awrc_settings',
};

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getUsers(): User[] {
    return getItem<User[]>(KEYS.USERS, []);
  },

  saveUser(user: User): void {
    const users = storage.getUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = user;
    } else {
      users.push(user);
    }
    setItem(KEYS.USERS, users);
  },

  findUserByEmail(email: string): User | undefined {
    return storage.getUsers().find((u) => u.email?.toLowerCase() === email.toLowerCase());
  },

  findUserByPhone(phone: string): User | undefined {
    return storage.getUsers().find((u) => u.phone === phone);
  },

  getCurrentUser(): User | null {
    return getItem<User | null>(KEYS.CURRENT_USER, null);
  },

  setCurrentUser(user: User | null): void {
    setItem(KEYS.CURRENT_USER, user);
  },

  getPosts(): Post[] {
    return getItem<Post[]>(KEYS.POSTS, []);
  },

  addPost(post: Post): void {
    const posts = storage.getPosts();
    posts.unshift(post);
    setItem(KEYS.POSTS, posts);
  },

  getSettings(): AppSettings {
    return getItem<AppSettings>(KEYS.SETTINGS, {
      darkMode: false,
      language: 'ar',
    });
  },

  saveSettings(settings: AppSettings): void {
    setItem(KEYS.SETTINGS, settings);
  },

  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  },

  logout(): void {
    localStorage.removeItem(KEYS.CURRENT_USER);
  },
};
