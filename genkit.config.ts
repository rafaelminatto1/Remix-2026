import { gemini20Flash, gemini25Flash, gemini25Pro, vertexAI } from "@genkit-ai/google-genai";
import { genkit } from "genkit";

export const ai = genkit({
  plugins: [
    vertexAI({
      location: "southamerica-east1",
    }),
  ],
});

// Modelos disponíveis por caso de uso
export const MODELS = {
  // Alto raciocínio: análise executiva, diagnósticos complexos, churn prediction
  PRO: gemini25Pro,

  // Uso geral: AI Scribe, análise postural, assistente, OCR
  FLASH: gemini25Flash,

  // Legado — manter para fallback
  FLASH_LEGACY: gemini20Flash,
} as const;

// Configurações de thinking para análises clínicas complexas
export const THINKING_CONFIG = {
  // Análises que precisam de raciocínio profundo (relatórios executivos, churn)
  DEEP: {
    thinkingConfig: {
      thinkingBudget: 16384,
      includeThoughts: false,
    },
  },
  // Análises intermediárias (planos de tratamento, insights de dashboard)
  MEDIUM: {
    thinkingConfig: {
      thinkingBudget: 4096,
      includeThoughts: false,
    },
  },
  // Sem thinking — respostas rápidas (chat, autocomplete)
  NONE: {
    thinkingConfig: {
      thinkingBudget: 0,
    },
  },
} as const;
