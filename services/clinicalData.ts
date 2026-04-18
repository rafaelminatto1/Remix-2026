import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

type CreateAnalysisInput = {
  clinicId: string;
  patientId: string;
  diagnosis?: string;
  treatment?: string;
  analysisResult?: unknown;
};

type CreateEvolutionInput = {
  clinicId: string;
  patientId: string;
  physioId: string;
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  rawTranscript?: string;
};

export async function createClinicalAnalysis(input: CreateAnalysisInput) {
  return addDoc(collection(db, "clinical_ai_analyses"), {
    clinicId: input.clinicId,
    patientId: input.patientId,
    diagnosis: input.diagnosis || "",
    suggestedTreatment: input.treatment || "",
    analysisResult: input.analysisResult || null,
    is_ai_generated: true,
    confirmed_by_pro: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function createClinicalEvolution(input: CreateEvolutionInput) {
  return addDoc(collection(db, "clinical_evolutions"), {
    clinicId: input.clinicId,
    patientId: input.patientId,
    physioId: input.physioId,
    subjective: input.subjective || "",
    objective: input.objective || "",
    assessment: input.assessment || "",
    plan: input.plan || "",
    rawTranscript: input.rawTranscript || "",
    is_ai_generated: true,
    confirmed_by_pro: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
