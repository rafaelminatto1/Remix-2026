import { patientAnalysisFlow } from "../services/aiService";

async function verify() {
  try {
    const _result = await patientAnalysisFlow({
      diagnosis: "Hérnia de disco L4-L5",
      patientHistory: "Paciente com dor crônica irradiada para perna direita.",
    });
  } catch (_error) {}
}

verify();
