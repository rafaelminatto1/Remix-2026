"use client";

import {
  assistantContextualResponseFlow,
  churnRiskFlow,
  clinicalEvolutionFlow,
  dashboardInsightFlow,
  executiveAnalysisFlow,
  generateJSON as genJSON,
  generateText as genText,
  transcribeAudioFlow,
} from "../../services/aiService";

export async function transcribeAudio(base64Audio: string) {
  try {
    return await transcribeAudioFlow({ base64Audio });
  } catch (_error: any) {
    return { error: "Falha ao transcrever áudio." };
  }
}

export async function generateText(prompt: string) {
  try {
    return await genText(prompt);
  } catch (_error: any) {
    return { error: "Falha ao gerar resposta." };
  }
}

export async function generateJSON(prompt: string, _schema?: any) {
  try {
    const data = await genJSON(prompt);
    return { data };
  } catch (_error: any) {
    return { error: "Falha ao processar dados." };
  }
}

export async function generateClinicalEvolution(rawNotes: string, painPoints: any[]) {
  try {
    const result = await clinicalEvolutionFlow({ rawNotes, painPoints });
    return { text: result.evolution };
  } catch (_error: any) {
    return { error: "Falha ao gerar evolução." };
  }
}

export async function generateExecutiveAnalysis(context: any) {
  try {
    const result = await executiveAnalysisFlow(context);
    return { text: result.analysis };
  } catch (_error: any) {
    return { error: "Falha ao gerar análise." };
  }
}

export async function generateDashboardInsight(kpis: any[]) {
  try {
    const result = await dashboardInsightFlow({ kpis });
    return { text: result.insight };
  } catch (_error: any) {
    return { error: "Falha ao gerar insight." };
  }
}

export async function analyzeChurnRisk(patientData: any) {
  try {
    const result = await churnRiskFlow(patientData);
    return { text: `${result.riskLevel}: ${result.action}` };
  } catch (_error: any) {
    return { error: "Falha ao analisar risco." };
  }
}

export async function generateAssistantContextualResponse(userQuery: string, context: any) {
  try {
    const result = await assistantContextualResponseFlow({ userQuery, context });
    return { text: result.response };
  } catch (_error: any) {
    return { error: "Falha ao gerar resposta." };
  }
}
