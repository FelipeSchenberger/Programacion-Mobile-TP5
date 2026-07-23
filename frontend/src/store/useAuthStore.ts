import { create } from 'zustand';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  jwt: string | null;
  login: (user: User, jwt: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  jwt: null,
  login: (user, jwt) => set({ user, jwt }),
  logout: () => set({ user: null, jwt: null }),
}));
