import { create } from "zustand";
import { User } from "firebase/auth";

interface AuthState {
  firebaseUser: User | null;
  token: string | null;
  setFirebaseUser: (user: User | null, token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  firebaseUser: null,
  token: null,
  setFirebaseUser: (user, token) => {
    set({ firebaseUser: user, token });
  },
  logout: () => {
    set({ firebaseUser: null, token: null });
  },
}));
