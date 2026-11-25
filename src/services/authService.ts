import axios from 'axios';
import api from '@/libs/axios';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  status: string;
  role: string;
  organizationId?: string;
  organizationName?: string;
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface CandidateRegistration {
  email: string;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

const USER_STORAGE_KEY = 'authUser';
const AUTH_CHANGE_EVENT = 'hireflow-auth-change';

export const authService = {
  login: async (email: string, password: string): Promise<AuthSession> => {
    const response = await api.post<ApiEnvelope<AuthSession>>('/auth/login', { email, password });
    return response.data.data;
  },

  register: async (input: {
    fullName: string;
    email: string;
    password: string;
    organizationName?: string;
  }): Promise<AuthSession> => {
    const response = await api.post<ApiEnvelope<AuthSession>>('/auth/register', input);
    return response.data.data;
  },

  getCurrentUser: async (): Promise<AuthUser> => {
    const response = await api.get<ApiEnvelope<AuthUser>>('/auth/me');
    return response.data.data;
  },

  registerCandidate: async (input: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<CandidateRegistration> => {
    const response = await api.post<ApiEnvelope<CandidateRegistration>>('/auth/candidate/register', input);
    return response.data.data;
  },

  verifyCandidateEmail: async (token: string): Promise<string> => {
    const response = await api.get<ApiEnvelope<string>>('/auth/candidate/verify-email', { params: { token } });
    return response.data.data;
  },

  resendCandidateVerification: async (email: string): Promise<void> => {
    await api.post('/auth/candidate/resend-verification', { email });
  },
};

export function saveAuthSession(session: AuthSession): void {
  localStorage.removeItem('token');
  localStorage.setItem('accessToken', session.accessToken);
  saveAuthUser(session.user);
}

export function saveAuthUser(user: AuthUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuthSession(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('accessToken');
  localStorage.removeItem(USER_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function isDashboardAdmin(role?: string): boolean {
  const normalizedRole = role?.replace(/^ROLE_/i, '').toUpperCase();
  return normalizedRole === 'ADMIN' || normalizedRole === 'OWNER';
}

export function isCandidateAccount(role?: string): boolean {
  return role?.replace(/^ROLE_/i, '').toUpperCase() === 'USER';
}

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiEnvelope<unknown>>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}
