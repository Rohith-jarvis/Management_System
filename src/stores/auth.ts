import { create } from 'zustand';
import type { User, View } from '@/lib/types';
import { api } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  view: View;
  loading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  signup: (data: { email: string; name: string; password: string; role: string; [key: string]: unknown }) => Promise<void>;
  logout: () => void;
  setView: (view: View) => void;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('pc_token') : null,
  view: (typeof window !== 'undefined' ? localStorage.getItem('pc_view') : null) as View || 'login',
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { user, token } = await api.login(email, password);
      localStorage.setItem('pc_token', token);
      const viewMap: Record<string, View> = { STUDENT: 'student', TPO: 'tpo', RECRUITER: 'recruiter' };
      const view = viewMap[user.role] || 'login';
      localStorage.setItem('pc_view', view);
      set({ user, token, view, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  signup: async (data) => {
    set({ loading: true, error: null });
    try {
      const { user, token } = await api.signup(data);
      localStorage.setItem('pc_token', token);
      const viewMap: Record<string, View> = { STUDENT: 'student', TPO: 'tpo', RECRUITER: 'recruiter' };
      const view = viewMap[user.role] || 'login';
      localStorage.setItem('pc_view', view);
      set({ user, token, view, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('pc_token');
    localStorage.removeItem('pc_view');
    set({ user: null, token: null, view: 'login' });
  },

  setView: (view) => {
    localStorage.setItem('pc_view', view);
    set({ view });
  },

  fetchMe: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const { user } = await api.me(token);
      const viewMap: Record<string, View> = { STUDENT: 'student', TPO: 'tpo', RECRUITER: 'recruiter' };
      set({ user, view: viewMap[user.role] || 'login' });
    } catch {
      get().logout();
    }
  },

  clearError: () => set({ error: null }),
}));