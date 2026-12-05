'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const router = useRouter();
  const pathname = usePathname();

  const loadFavorites = useCallback(async () => {
    try {
      const { ids } = await api('/me/favorites');
      setFavoriteIds(new Set(ids.map(String)));
    } catch {
      setFavoriteIds(new Set());
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const { user: u } = await api('/auth/me');
      setUser(u);
      await loadFavorites();
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [loadFavorites]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (email, password) => {
      const { user: u } = await api('/auth/login', { method: 'POST', body: { email, password } });
      setUser(u);
      await loadFavorites();
      return u;
    },
    [loadFavorites],
  );

  const register = useCallback(async (payload) => {
    const { user: u } = await api('/auth/register', { method: 'POST', body: payload });
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setFavoriteIds(new Set());
    router.push('/');
  }, [router]);

  const toggleFavorite = useCallback(
    async (id) => {
      if (!user) {
        router.push(`/entrar?next=${encodeURIComponent(pathname)}`);
        return;
      }
      const key = String(id);
      const had = favoriteIds.has(key);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        had ? next.delete(key) : next.add(key);
        return next;
      });
      try {
        await api(`/me/favorites/${key}`, { method: had ? 'DELETE' : 'POST' });
      } catch {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          had ? next.add(key) : next.delete(key);
          return next;
        });
      }
    },
    [user, favoriteIds, router, pathname],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isSeller: ['owner', 'broker', 'admin'].includes(user?.role),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refresh,
      favoriteIds,
      toggleFavorite,
    }),
    [user, loading, login, register, logout, refresh, favoriteIds, toggleFavorite],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
