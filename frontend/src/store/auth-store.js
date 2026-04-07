import { create } from 'zustand';

const tokenKey = 'priceoptima-token';
const sessionKey = 'priceoptima-session';

export const useAuthStore = create((set) => ({
  token: localStorage.getItem(tokenKey),
  user: JSON.parse(localStorage.getItem(sessionKey) || 'null')?.user || null,
  organization: JSON.parse(localStorage.getItem(sessionKey) || 'null')?.organization || null,
  setSession(payload) {
    localStorage.setItem(tokenKey, payload.token);
    localStorage.setItem(sessionKey, JSON.stringify({ user: payload.user, organization: payload.organization }));
    set({ token: payload.token, user: payload.user, organization: payload.organization });
  },
  clearSession() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(sessionKey);
    set({ token: null, user: null, organization: null });
  }
}));
