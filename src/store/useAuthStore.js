import { create } from 'zustand';
import api, { parseApiError } from '../lib/api';
import { resetVaultStore } from './useVaultStore';

const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  error: null,
  async register(payload) {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', payload);
      set({ user: data.data, loading: false });
      return data.data;
    } catch (error) {
      const message = parseApiError(error);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },
  async login(payload) {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', payload);
      set({ user: data.data, loading: false });
      return data.data;
    } catch (error) {
      const message = parseApiError(error);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },
  async fetchProfile() {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.data, loading: false });
      return data.data;
    } catch (error) {
      set({ loading: false, user: null });
      resetVaultStore();
      return null;
    }
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ user: null });
      resetVaultStore();
    }
  },
}));

export default useAuthStore;
