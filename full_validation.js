import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  query,
  updateDoc,
  where,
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
// CRITICAL: Explicitly target the São Paulo database
const db = initializeFirestore(app, {}, "fisioflow-sp");

async function runValidation() {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      requiredEnv("FISIOFLOW_TEST_EMAIL"),
      requiredEnv("FISIOFLOW_TEST_PASSWORD")
    );
    const user = userCredential.user;
    const clinicId = "clinic_demo_2026";
    const patientData = {
      name: "Paciente Teste Gemini",
      email: "teste_gemini@fisioflow.com",
      phone: "11999999999",
      clinicId: clinicId,
      createdAt: new Date().toISOString(),
      isActive: true,
    };
    const patientRef = await addDoc(collection(db, "patients"), patientData);
    const patientId = patientRef.id;
    const patientSnap = await getDoc(doc(db, "patients", patientId));
    if (patientSnap.exists() && patientSnap.data().name === patientData.name) {
    } else {
      throw new Error("Falha ao verificar criação do paciente.");
    }
    await updateDoc(doc(db, "patients", patientId), {
      name: "Paciente Teste Gemini (Editado)",
      condition: "Dor Lombar Crônica",
    });
    const editedSnap = await getDoc(doc(db, "patients", patientId));
    if (editedSnap.data().name === "Paciente Teste Gemini (Editado)") {
    } else {
      throw new Error("Falha ao verificar edição do paciente.");
    }
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 1);
    startTime.setHours(14, 0, 0, 0);

    const appointmentData = {
      patientId: patientId,
      patientName: "Paciente Teste Gemini (Editado)",
      clinicId: clinicId,
      startTime: startTime.toISOString(),
      endTime: new Date(startTime.getTime() + 3600000).toISOString(),
      status: "scheduled",
      type: "presencial",
      therapistId: user.uid,
      createdAt: new Date().toISOString(),
    };
    const appointmentRef = await addDoc(collection(db, "appointments"), appointmentData);
    const appointmentId = appointmentRef.id;
    const q = query(collection(db, "appointments"), where("patientId", "==", patientId));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
    } else {
      throw new Error("Sessão não encontrada na agenda.");
    }
    await deleteDoc(doc(db, "appointments", appointmentId));
    await deleteDoc(doc(db, "patients", patientId));
    process.exit(0);
  } catch (_error) {
    process.exit(1);
  }
}

runValidation();
