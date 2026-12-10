'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Admin, AuthData } from '@/types/api';

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: AuthData) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('adminAuth');
    if (saved) {
      try {
        const data: AuthData = JSON.parse(saved);
        setAdmin(data.admin);
        setToken(data.token);
      } catch {
        localStorage.removeItem('adminAuth');
      }
    }
  }, []);

  function login(data: AuthData) {
    setAdmin(data.admin);
    setToken(data.token);
    localStorage.setItem('adminAuth', JSON.stringify(data));
  }

  function logout() {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem('adminAuth');
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  }

  return (
    <AuthContext.Provider value={{ admin, token, isAuthenticated: !!(admin && token), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
