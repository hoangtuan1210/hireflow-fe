import { useMemo, useSyncExternalStore } from 'react';
import type { AuthUser } from '@/services/authService';

const USER_STORAGE_KEY = 'authUser';
const AUTH_CHANGE_EVENT = 'hireflow-auth-change';
const getServerSnapshot = () => null;

function subscribe(callback: () => void): () => void {
  const handleChange = () => callback();
  window.addEventListener(AUTH_CHANGE_EVENT, handleChange);
  window.addEventListener('storage', handleChange);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, handleChange);
    window.removeEventListener('storage', handleChange);
  };
}

function getSnapshot(): string | null {
  return localStorage.getItem(USER_STORAGE_KEY);
}

export function useAuthUser(): AuthUser | null {
  const storedUser = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return useMemo(() => {
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      return null;
    }
  }, [storedUser]);
}
