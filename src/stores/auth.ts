import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, User } from '../types'

interface AuthState {
  user: Omit<User, 'password'> | null
  login: (u: Omit<User, 'password'>) => void
  logout: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (u) => set({ user: u }),
      logout: () => set({ user: null }),
    }),
    { name: 'rmc-auth' },
  ),
)

export function useRole(): Role | null {
  return useAuth(s => s.user?.role ?? null)
}
