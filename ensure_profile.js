import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, initializeFirestore, serverTimestamp, setDoc } from "firebase/firestore";

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  return value;
}

const firebaseConfig = {
  apiKey: requiredEnv("VITE_FIREBASE_API_KEY"),
  authDomain: requiredEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "gen-lang-client-0712485137",
  storageBucket: requiredEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: requiredEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  appId: requiredEnv("VITE_FIREBASE_APP_ID"),
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, {}, "fisioflow-sp");

async function ensureProfile() {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      requiredEnv("FISIOFLOW_TEST_EMAIL"),
      requiredEnv("FISIOFLOW_TEST_PASSWORD")
    );
    const user = userCredential.user;

    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const clinicId = process.env.FISIOFLOW_TEST_CLINIC_ID || "clinic_demo_2026";
      const role = process.env.FISIOFLOW_TEST_ROLE || "clinician";
      await setDoc(userRef, {
        name: process.env.FISIOFLOW_TEST_NAME || user.email?.split("@")[0] || "Usuário",
        email: user.email,
        clinicId: clinicId,
        role,
        createdAt: serverTimestamp(),
      });

      // Criar clínica se não existir
      const clinicRef = doc(db, "clinics", clinicId);
      const clinicSnap = await getDoc(clinicRef);
      if (!clinicSnap.exists()) {
        await setDoc(clinicRef, {
          name: "Clínica FisioFlow",
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          status: "active",
        });
      }
    } else {
    }
    process.exit(0);
  } catch (_error) {
    process.exit(1);
  }
}

ensureProfile();
