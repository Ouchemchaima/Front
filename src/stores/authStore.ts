// src/stores/authStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// === Types ===
interface User {
  id: string;
  username: string;
  name?: string;
  email?: string;
  role: 'ADMIN' | 'USER';
  isAdmin: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean; // New: For initial load state
  login: (username: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  getToken: () => string | null;
  initialize: () => void; // New: For rehydration
}

// === API — CORRIGÉ : 8082, pas 9090 ===
const API_BASE_URL = 'http://localhost:9090';

// === HELPER: Decode JWT ===
const decodeJWT = (token: string): User | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const role = payload.role || 'USER';
    return {
      id: payload.sub || '',
      username: payload.username || '',
      name: payload.name || '',
      email: payload.email || '',
      role: role as 'ADMIN' | 'USER',
      isAdmin: role === 'ADMIN',
    };
  } catch (e) {
    console.error('JWT decode error:', e);
    return null;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      loading: true, // Start loading to avoid flash

      // === INITIALIZE (called on app mount) ===
      initialize: async () => {
        const { loading } = get();
        if (!loading) return;

        try {
          const token = localStorage.getItem('token');
          if (token) {
            const user = decodeJWT(token);
            if (user) {
              set({ token, user, isAuthenticated: true, loading: false });
              return;
            }
          }
        } catch (error) {
          console.error('Auth init error:', error);
        }

        // No valid token/user
        set({ token: null, user: null, isAuthenticated: false, loading: false });
        if (localStorage.getItem('token')) {
          localStorage.removeItem('token'); // Clean invalid token
        }
      },

      // === LOGIN ===
      login: async (username: string, password: string): Promise<boolean> => {
        try {
          const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          });

          if (!response.ok) {
            console.error(`Login failed: ${response.status} ${response.statusText}`);
            return false;
          }

          const data = await response.json();
          const token = data.token;

          if (!token) {
            console.error('Token manquant');
            return false;
          }

          const user = decodeJWT(token);
          if (!user) return false;

          set({ token, user, isAuthenticated: true, loading: false });
          localStorage.setItem('token', token);
          return true;
        } catch (error) {
          console.error('Erreur réseau:', error);
          return false;
        }
      },

      // === SIGNUP ===
      signup: async (email: string, password: string, name: string): Promise<boolean> => {
        try {
          const res = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
          });
          if (!res.ok) return false;
          return await get().login(email, password);
        } catch (error) {
          console.error('Signup failed:', error);
          return false;
        }
      },

      // === LOGOUT ===
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false, loading: false });
        localStorage.removeItem('token');
      },

      // === GET TOKEN ===
      getToken: () => get().token,
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        token: state.token, 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      }),
      // Removed onRehydrateStorage to fix TS error - initial loading handles it
    }
  )
);

// Auto-initialize after hydration
useAuthStore.persist.onFinishHydration(() => {
  useAuthStore.getState().initialize();
});