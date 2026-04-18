import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  initializeFirestore,
  updateDoc,
} from "firebase/firestore";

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

async function runTest() {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      requiredEnv("FISIOFLOW_TEST_EMAIL"),
      requiredEnv("FISIOFLOW_TEST_PASSWORD")
    );
    const _user = userCredential.user;
    const clinicId = "clinic_demo_2026"; // Usando o ID padrão do dashboard para o teste
    const patientData = {
      name: "Paciente Teste Gemini",
      email: "teste@gemini.com",
      phone: "11999999999",
      clinicId: clinicId,
      createdAt: new Date().toISOString(),
    };
    const patientRef = await addDoc(collection(db, "patients"), patientData);
    await updateDoc(doc(db, "patients", patientRef.id), {
      name: "Paciente Teste Gemini (Editado)",
      condition: "Dor Lombar",
    });
    const appointmentData = {
      patientId: patientRef.id,
      patientName: "Paciente Teste Gemini (Editado)",
      clinicId: clinicId,
      startTime: new Date(Date.now() + 86400000).toISOString(), // Amanhã
      endTime: new Date(Date.now() + 86400000 + 3600000).toISOString(),
      status: "scheduled",
      type: "presencial",
      createdAt: new Date().toISOString(),
    };
    const appointmentRef = await addDoc(collection(db, "appointments"), appointmentData);
    await deleteDoc(doc(db, "appointments", appointmentRef.id));
    await deleteDoc(doc(db, "patients", patientRef.id));
    process.exit(0);
  } catch (_error) {
    process.exit(1);
  }
}

runTest();
