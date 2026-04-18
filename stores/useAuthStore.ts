import type { User } from "firebase/auth";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: string;
  clinicId: string;
  status: "active" | "pending_review" | "inactive";
  avatar?: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        profile: null,
        loading: true,
        setUser: (user) => set({ user }, false, "setUser"),
        setProfile: (profile) => set({ profile }, false, "setProfile"),
        setLoading: (loading) => set({ loading }, false, "setLoading"),
        logout: () => set({ user: null, profile: null }, false, "logout"),
      }),
      {
        name: "fisioflow-auth",
        partialize: (state) => ({ profile: state.profile }),
      }
    ),
    { name: "AuthStore" }
  )
);
