import { signOut as firebaseSignOut, onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import {
  capturePostHogEvent,
  identifyPostHogUser,
  PhEvents,
  resetPostHogUser,
} from "../lib/posthog";
import { clearSentryUser, setSentryUser } from "../lib/sentry";
import { useAuthStore } from "../stores/useAuthStore";

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  clinicId: string;
  role: string;
  status?: string;
  photoURL?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    setUser: setStoreUser,
    setProfile: setStoreProfile,
    logout: storeLogout,
  } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setStoreUser(firebaseUser);

      if (firebaseUser) {
        // Wire Sentry + PostHog identity on login
        setSentryUser(firebaseUser.uid);
        capturePostHogEvent(PhEvents.USER_LOGIN, { method: "firebase" });

        const profileRef = doc(db, "users", firebaseUser.uid);
        const unsubProfile = onSnapshot(
          profileRef,
          async (docSnap) => {
            if (docSnap.exists()) {
              const p = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || "",
                ...docSnap.data(),
              } as UserProfile;
              setProfile(p);
              setStoreProfile(p);
              // Identify with role+clinic for PostHog segmentation (no PII)
              identifyPostHogUser(firebaseUser.uid, {
                clinicId: p.clinicId,
                role: p.role,
              });
            } else {
              const defaultProfile = {
                name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Usuário",
                email: firebaseUser.email || "",
                clinicId: import.meta.env.VITE_DEFAULT_CLINIC_ID || "clinic_demo_2026",
                role: "clinician",
                status: "pending_review",
                createdAt: serverTimestamp(),
              };
              try {
                await setDoc(profileRef, defaultProfile);
              } catch (_e) {}
              const p = {
                uid: firebaseUser.uid,
                ...defaultProfile,
                createdAt: undefined,
              } as unknown as UserProfile;
              setProfile(p);
              setStoreProfile(p);
            }
            setLoading(false);
          },
          (_error) => {
            setLoading(false);
          }
        );

        return () => unsubProfile();
      } else {
        setProfile(null);
        setLoading(false);
        clearSentryUser();
        resetPostHogUser();
        storeLogout();
      }
    });

    return () => unsubscribe();
  }, [setStoreUser, setStoreProfile, storeLogout]);

  const signOut = async () => {
    capturePostHogEvent(PhEvents.USER_LOGOUT);
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
