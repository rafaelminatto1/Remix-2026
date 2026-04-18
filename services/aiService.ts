import { httpsCallable } from "firebase/functions";
import { functions } from "../lib/firebase";

let aiAvailable = true;

async function callModel(prompt: string | any[]): Promise<string> {
  if (!aiAvailable) throw new Error("AI_UNAVAILABLE");
  try {
    const generateAiContent = httpsCallable(functions, "generateAiContent");
    const result = await generateAiContent({ prompt });
    return ((result.data as any)?.text || "").trim();
  } catch (e: any) {
    if (
      e?.code === "functions/unauthenticated" ||
      e?.code === "functions/failed-precondition" ||
      e?.status === 403 ||
      e?.status === 404 ||
      e?.message?.includes("API_KEY")
    ) {
      aiAvailable = false;
    }
    throw e;
  }
}

async function generateJSON(prompt: string): Promise<any> {
  if (!aiAvailable) throw new Error("AI_UNAVAILABLE");
  const text = await callModel(`${prompt} Retorne APENAS JSON puro, sem blocos de código.`);
  const clean = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
  return JSON.parse(clean);
}

export const patientAnalysisFlow = async (input: any) => {
  try {
    const prompt = `Você é um assistente fisioterapeuta especialista. Analise: "${input.diagnosis}". Histórico: "${input.patientHistory || "N/A"}". Retorne JSON com 'suggestions' (array de strings) e 'clinicalReasoning' (string).`;
    return await generateJSON(prompt);
  } catch {
    return { suggestions: [], clinicalReasoning: "IA indisponível." };
  }
};

export const voiceEvolutionFlow = async (input: {
  transcript: string;
  patientName?: string;
  patientAge?: number;
  condition?: string;
}) => {
  try {
    const prompt = `
            Você é um fisioterapeuta de elite com 20 anos de experiência clínica. 
            Sua tarefa é transcrever a consulta abaixo para o padrão SOAP (Subjetivo, Objetivo, Avaliação, Plano) de forma técnica e concisa.

            DADOS DO PACIENTE:
            - Nome: ${input.patientName || "Paciente"}
            - Diagnóstico Base: ${input.condition || "Geral"}

            TRANSCRICÃO DO FISIOTERAPEUTA:
            "${input.transcript}"

            INSTRUÇÕES TÉCNICAS:
            1. SUBJECTIVE: Capture queixas principais, localização da dor, escala EVA mencionada e relatos sobre atividades de vida diária.
            2. OBJECTIVE: Foque em sinais vitais (se houver), ADM (graus), força muscular (0-5), presença de edema, creptação ou testes ortopédicos citados.
            3. ASSESSMENT: Use terminologia técnica (ex: "instabilidade articular", "déficit proprioceptivo", "melhora no controle motor"). Faça correlação com a evolução.
            4. PLAN: Detalhe a conduta (ex: Liberação miofascial, Cinesioterapia segmentar, Fortalecimento excêntrico, TENS).

            REGRAS DE OURO:
            - Use terminologia fisioterapêutica profissional do Brasil.
            - Seja extremamente conciso.
            - Retorne APENAS o JSON puro com as chaves "subjective", "objective", "assessment", "plan".
        `;
    return await generateJSON(prompt);
  } catch (_error) {
    return { subjective: "", objective: "", assessment: "", plan: "" };
  }
};

export const clinicalEvolutionFlow = async (input: any) => {
  try {
    const prompt = `Crie evolução SOAP HTML. Notas: ${input.rawNotes}. Pontos: ${JSON.stringify(input.painPoints)}`;
    return { evolution: await callModel(prompt) };
  } catch {
    return { evolution: "" };
  }
};

export const dashboardInsightFlow = async (input: any) => {
  try {
    const prompt = `Gere insight estratégico para KPIs: ${JSON.stringify(input.kpis)}`;
    return { insight: await callModel(prompt) };
  } catch {
    return { insight: "Foque na retenção de pacientes este mês." };
  }
};

export const executiveAnalysisFlow = async (input: any) => {
  try {
    const prompt = `Gere análise executiva: ${JSON.stringify(input)}`;
    return { analysis: await callModel(prompt) };
  } catch {
    return { analysis: "" };
  }
};

export const churnRiskFlow = async (input: any) => {
  try {
    const prompt = `Analise risco churn JSON (riskLevel: low/medium/high, reason, action): ${JSON.stringify(input)}`;
    return await generateJSON(prompt);
  } catch {
    return { riskLevel: "low", reason: "IA indisponível", action: "Monitorar manualmente" };
  }
};

export const analyzeFinancialRiskFlow = async (input: any) => {
  try {
    const prompt = `Analise risco financeiro JSON (riskLevel, summary, recommendations: array): ${JSON.stringify(input)}`;
    return await generateJSON(prompt);
  } catch {
    return { riskLevel: "low", summary: "IA indisponível", recommendations: [] };
  }
};

export const transcribeAudioFlow = async (input: any) => {
  try {
    const result = await callModel([
      "Transcreva áudio clínico.",
      { inlineData: { data: input.base64Audio, mimeType: "audio/webm" } },
    ]);
    return { text: result };
  } catch {
    return { text: "" };
  }
};

export const assistantContextualResponseFlow = async (input: any) => {
  try {
    const prompt = `Assistente FisioFlow. Contexto: ${JSON.stringify(input.context)}. Pergunta: "${input.userQuery}"`;
    return { response: await callModel(prompt) };
  } catch {
    return { response: "Assistente de IA indisponível no momento." };
  }
};

export const generateText = async (prompt: string) => {
  try {
    return { text: await callModel(prompt) };
  } catch {
    return { text: "" };
  }
};

export const generateContent = async (prompt: string | any[]) => {
  try {
    return { text: await callModel(prompt) };
  } catch {
    return { text: "" };
  }
};

export { generateJSON };

export const posturalAiFlow = async (input: {
  metrics: any;
  patientName?: string;
  condition?: string;
}) => {
  try {
    const prompt = `
            Você é um especialista em biomecânica e fisioterapia esportiva. 
            Analise os seguintes dados de fotogrametria computadorizada do paciente ${input.patientName || "Anonimizado"}:

            MÉTRICAS COLETADAS:
            ${JSON.stringify(input.metrics, null, 2)}

            DIAGNÓSTICO BASE (Se houver): ${input.condition || "N/A"}

            TAREFA:
            Gere um laudo clínico profissional em formato HTML (usando tags básicas como <b>, <p>, <ul>, <li>) contendo:
            1. ANÁLISE GLOBAL: Resumo do alinhamento postural.
            2. DISFUNÇÕES DETECTADAS: Liste as principais assimetrias (Ombros, Pelve, Joelhos, Cabeça).
            3. IMPACTO CLÍNICO: Quais as possíveis consequências dessas alterações para a dor do paciente.
            4. RECOMENDAÇÕES DE CONDUTA: Sugira exercícios ou correções biomecânicas.

            REGRAS:
            - Seja técnico e empático.
            - Não use blocos de código markdown, apenas o conteúdo HTML puro.
        `;
    return { report: await callModel(prompt) };
  } catch (_error) {
    return { report: "Falha ao gerar análise automática." };
  }
};
