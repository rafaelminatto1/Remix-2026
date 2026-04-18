import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gen-lang-client-0712485137",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const appCheckSiteKey =
  import.meta.env.VITE_APPCHECK_RECAPTCHA_SITE_KEY || import.meta.env.VITE_RECAPTCHA_SITE_KEY;

// Authentication
export const auth = getAuth(app);

// Firestore with Persistent Cache (Offline Support) — banco em São Paulo
export const db = initializeFirestore(
  app,
  {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  },
  "fisioflow-sp"
);

// Storage
export const storage = getStorage(app);

// Optional browser services are lazy-loaded so the initial Firebase chunk only
// contains services needed for auth/data access.
export async function getAnalyticsInstance() {
  if (typeof window === "undefined") return null;
  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (!(await isSupported())) return null;
    return getAnalytics(app);
  } catch {
    return null;
  }
}

export async function getPerformanceInstance() {
  if (typeof window === "undefined") return null;
  try {
    const { getPerformance } = await import("firebase/performance");
    return getPerformance(app);
  } catch {
    return null;
  }
}

export async function getRemoteConfigInstance() {
  if (typeof window === "undefined") return null;
  try {
    const { getRemoteConfig } = await import("firebase/remote-config");
    return getRemoteConfig(app);
  } catch {
    return null;
  }
}

export async function getMessagingInstance() {
  if (typeof window === "undefined") return null;
  try {
    const { getMessaging, isSupported } = await import("firebase/messaging");
    if (!(await isSupported())) return null;
    return getMessaging(app);
  } catch {
    return null;
  }
}

export async function initAppCheck() {
  if (typeof window === "undefined" || !appCheckSiteKey) return null;
  try {
    const { initializeAppCheck, ReCaptchaV3Provider } = await import("firebase/app-check");
    return initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (_error) {
    return null;
  }
}

void initAppCheck();

// Functions
export const functions = getFunctions(app, "southamerica-east1");

export default app;
