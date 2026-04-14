
'use server';

import { GoogleGenAI } from "@google/genai";
import { KPI } from '../../types';

// Helper para inicializar a IA apenas quando necessário
const getAiClient = () => {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("API_KEY não configurada. Funcionalidades de IA serão limitadas.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Gera texto simples via Gemini
 */
export async function generateText(prompt: string, model: string = 'gemini-3-flash-preview') {
  const ai = getAiClient();
  if (!ai) {
    return { error: 'Chave de API não configurada.' };
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return { text: response.text };
  } catch (error: any) {
    console.error("AI Text Error:", error);
    return { error: 'Falha ao gerar resposta da IA.' };
  }
}

/**
 * Gera JSON estruturado via Gemini
 */
export async function generateJSON(prompt: string, model: string = 'gemini-3-flash-preview') {
  const ai = getAiClient();
  if (!ai) {
    return { error: 'Chave de API não configurada.' };
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    const text = response.text || '{}';
    const cleanJson = text.replace(/```json|```/g, '').trim();
    
    return { data: JSON.parse(cleanJson) };
  } catch (error: any) {
    console.error("AI JSON Error:", error);
    return { error: 'Falha ao processar dados estruturados da IA.' };
  }
}

/**
 * Análise Específica: Relatório Executivo (CFO Virtual)
 */
export async function generateExecutiveAnalysis(context: any) {
  const prompt = `Atue como um CFO e Diretor Clínico Sênior. 
  Analise os seguintes dados financeiros e operacionais: ${JSON.stringify(context)}.
  
  Gere um relatório executivo curto (máx 3 parágrafos) contendo:
  1. 💰 **Veredito Financeiro**: Analise a margem de lucro e eficiência.
  2. ⚙️ **Eficiência Operacional**: Comente sobre a taxa de ocupação ou sucesso.
  3. 🚀 **Ação Tática**: Uma recomendação clara para a próxima semana.
  
  Use HTML simples (<b>, <br>) para formatação.`;

  return generateText(prompt);
}

/**
 * Análise Específica: Insight Rápido do Dashboard
 */
export async function generateDashboardInsight(kpis: KPI[]) {
  const kpiSummary = kpis.map(k => `${k.title}: ${k.value} (${k.trend}% tnd)`).join(', ');
  const prompt = `Atue como um consultor de negócios. Dados atuais: ${kpiSummary}.
  Gere UM insight estratégico curto (máx 20 palavras) para o dono da clínica.`;

  return generateText(prompt);
}

/**
 * Análise Específica: Evolução Clínica
 */
export async function generateClinicalEvolution(rawNotes: string, painPoints: any[]) {
  const prompt = `Atue como um fisioterapeuta experiente.
  Com base nas seguintes informações brutas da sessão, reescreva e expanda o texto para criar uma evolução clínica profissional, clara e objetiva (formato SOAP ou similar).
  
  Notas brutas/Rascunho: ${rawNotes || 'Sessão de rotina.'}
  Pontos de Dor (Mapa 3D): ${JSON.stringify(painPoints.map(p => ({ local: p.muscleGroup, intensidade: p.intensity, tipo: p.type })))}
  
  Retorne apenas o texto da evolução formatado em HTML simples (<b>, <br>, <ul>, <li>). Não inclua saudações ou explicações extras.`;

  return generateText(prompt);
}
