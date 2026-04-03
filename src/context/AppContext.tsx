import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage, type User, type AppSettings } from '@/lib/storage';
import { type Language } from '@/lib/translations';

interface AppContextType {
  user: User | null;
  settings: AppSettings;
  login: (user: User) => void;
  logout: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  lang: Language;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storage.getCurrentUser());
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  useEffect(() => {
    const body = document.body;
    if (settings.language === 'en') {
      body.classList.add('ltr');
      body.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('lang', 'en');
    } else {
      body.classList.remove('ltr');
      body.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    }
  }, [settings.language]);

  const login = useCallback((newUser: User) => {
    storage.setCurrentUser(newUser);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    storage.logout();
    setUser(null);
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      storage.saveSettings(next);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        settings,
        login,
        logout,
        updateSettings,
        lang: settings.language,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
