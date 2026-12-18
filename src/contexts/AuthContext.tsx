import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_ACCOUNTS } from '../data/demoAccounts';
import { DemoUser, UserRole } from '../types';

/**
 * CLIENT-SIDE DEMO AUTHENTICATION NOTICE:
 * This context provides instant role-based demo access and localStorage session persistence
 * solely for product demonstrations. It is NOT production-grade security.
 * For production deployment, replace with Supabase Auth JWT verification and PostgreSQL RLS.
 */

interface AuthContextValue {
  user: DemoUser | null;
  isDemoMode: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (val: boolean) => void;
  loginAsRole: (role: UserRole) => DemoUser;
  loginWithEmail: (email: string, password: string, remember?: boolean) => { ok: boolean; user?: DemoUser; error?: string };
  logout: () => void;
  demoAccounts: DemoUser[];
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_STORAGE_KEY = 'neev_demo_active_user_v1';
const DARK_STORAGE_KEY = 'neev_portal_dark_mode_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DemoUser;
    } catch {
      // ignore
    }
    return null;
  });

  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(DARK_STORAGE_KEY, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  const setDarkMode = (val: boolean) => setDarkModeState(val);
  const toggleDarkMode = () => setDarkModeState((prev) => !prev);

  const loginAsRole = (role: UserRole): DemoUser => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role) || DEMO_ACCOUNTS[0];
    setUser(account);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(account));
    } catch {
      // ignore
    }
    return account;
  };

  const loginWithEmail = (email: string, password: string): { ok: boolean; user?: DemoUser; error?: string } => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Please enter both email and password.' };
    }
    const matched = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (matched) {
      setUser(matched);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(matched));
      } catch {
        // ignore
      }
      return { ok: true, user: matched };
    }
    // Allow any demo-format login to enter Student portal in demo mode if password >= 4 chars
    if (password.length >= 4) {
      const customStudent: DemoUser = {
        ...DEMO_ACCOUNTS[0],
        email: email.trim(),
      };
      setUser(customStudent);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(customStudent));
      } catch {
        // ignore
      }
      return { ok: true, user: customStudent };
    }
    return { ok: false, error: 'Invalid credentials. Use Explore Demo for 1-click access.' };
  };

  const logout = () => {
    setUser(null);
    setDarkModeState(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemoMode: true,
        darkMode,
        toggleDarkMode,
        setDarkMode,
        loginAsRole,
        loginWithEmail,
        logout,
        demoAccounts: DEMO_ACCOUNTS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
