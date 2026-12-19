import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthSession } from '@/types/dto';
import type { User, UserRole } from '@/types/domain';

interface AuthState {
  session: AuthSession | null;
  sessionExpiredReason: string | null;
  setSession: (session: AuthSession) => void;
  clearSession: (reason?: string) => void;
  updateUser: (user: Partial<User>) => void;
  getToken: () => string | null;
  getRole: () => UserRole | null;
}

/**
 * Auth state store.
 * Note: JWT token is kept in memory only (not persisted to localStorage) to reduce
 * XSS token exposure; only non-sensitive mock session metadata or UX flags are
 * persisted when in mock mode.
 */
let inMemoryToken: string | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      sessionExpiredReason: null,
      setSession: (session) => {
        inMemoryToken = session.token;
        set({ session, sessionExpiredReason: null });
      },
      clearSession: (reason) => {
        inMemoryToken = null;
        set({ session: null, sessionExpiredReason: reason || null });
      },
      updateUser: (partial) => {
        const current = get().session;
        if (!current) return;
        set({
          session: {
            ...current,
            user: { ...current.user, ...partial },
          },
        });
      },
      getToken: () => inMemoryToken || get().session?.token || null,
      getRole: () => get().session?.role || null,
    }),
    {
      name: 'lyra-auth-session',
      partialize: (state) => {
        // Never persist live bearer tokens in localStorage; only persist mock preview session
        if (state.session?.isMockSession) {
          return {
            session: { ...state.session, token: null },
          };
        }
        return { session: null };
      },
    }
  )
);
