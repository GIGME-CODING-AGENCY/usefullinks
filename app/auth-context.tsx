"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";


interface UserType {
  email: string;
  id: string;
  freeDownloads: number;
  referralCount: number;
  name?: string;
  avatar?: string;
  referralCode?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: UserType | null;
  setUser: (user: UserType | null) => void;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);


  async function refreshUser() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        console.log('[AUTH-CONTEXT] User data from /api/auth/me:', data.user);
        setUser(data.user);
      } else {
        console.log('[AUTH-CONTEXT] Failed to fetch user, status:', res.status);
        setUser(null);
      }
    } catch (error) {
      console.log('[AUTH-CONTEXT] Error fetching user:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    } catch (e) {
      console.log('[AUTH-CONTEXT] logout failed', e)
    } finally {
      setUser(null)
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
