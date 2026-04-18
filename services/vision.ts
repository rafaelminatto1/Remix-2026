/**
 * FisioFlow — OCR clínico via Gemini Vision
 *
 * Digitaliza documentos em papel: receitas, laudos, exames, encaminhamentos.
 * Extrai texto e popula automaticamente campos do perfil do paciente.
 *
 * A chamada passa pelo backend para evitar chaves de IA no bundle do navegador.
 */
import { generateContent } from "./aiService";

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface OcrResult {
  fullText: string;
  blocks: string[];
  confidence: number;
  suggestedFields: SuggestedFields;
}

export interface SuggestedFields {
  patientName?: string;
  diagnosis?: string;
  medications?: string[];
  restrictions?: string[];
  doctor?: string;
  crm?: string;
  date?: string;
  observations?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Extrai informações relevantes do texto OCR usando regex e heurísticas.
 * Para maior precisão, pode-se enviar o texto ao Gemini para estruturação.
 */
function extractFields(text: string): SuggestedFields {
  const _lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const lower = text.toLowerCase();

  const fields: SuggestedFields = {};

  // Data: formatos DD/MM/AAAA ou AAAA-MM-DD
  const dateMatch = text.match(/\b(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/);
  if (dateMatch) fields.date = dateMatch[1];

  // CRM do médico
  const crmMatch = text.match(/CRM[:\s-]*([A-Z]{0,2}[:\s-]?\d{4,6})/i);
  if (crmMatch) fields.crm = crmMatch[1].trim();

  // Medicamentos (após "prescr", "uso:", "medicação:", "medicamentos:")
  const medSection = lower.indexOf("medicam");
  const prescSection = lower.indexOf("prescri");
  const startIdx = Math.max(medSection, prescSection);
  if (startIdx !== -1) {
    const medText = text.slice(startIdx, startIdx + 500);
    const medLines = medText
      .split("\n")
      .slice(1, 6)
      .map((l) => l.trim())
      .filter((l) => l.length > 3);
    if (medLines.length) fields.medications = medLines;
  }

  // Diagnóstico / Hipótese diagnóstica
  const diagMatch = text.match(/(?:diagnós[a-z]*|hipótese|CID|patologia)[:\s-]+([^\n]{10,100})/i);
  if (diagMatch) fields.diagnosis = diagMatch[1].trim();

  // Restrições / Contra-indicações
  const restrictMatch = text.match(
    /(?:restrição|contraindicad[ao]|contraindicação|proibido)[:\s-]+([^\n]{5,150})/i
  );
  if (restrictMatch) fields.restrictions = [restrictMatch[1].trim()];

  // Observações (últimas linhas ou após "obs")
  const obsIdx = lower.indexOf("obs");
  if (obsIdx !== -1) {
    fields.observations = text
      .slice(obsIdx, obsIdx + 200)
      .replace(/obs[.:\s]*/i, "")
      .trim();
  }

  return fields;
}

// ─── API pública ─────────────────────────────────────────────────────────────

export const vision = {
  isAvailable: () => true,

  /**
   * Extrai texto de uma imagem ou PDF usando Gemini Vision via Cloud Functions.
   * @param file - Imagem (JPG, PNG, WEBP) ou PDF
   * @returns Texto extraído + campos sugeridos
   */
  ocr: async (file: File): Promise<OcrResult> => {
    const result = await vision.ocrWithGemini(file);
    let suggestedFields: SuggestedFields = extractFields(result.text);
    try {
      suggestedFields = JSON.parse(result.structured) as SuggestedFields;
    } catch {
      // Mantém heurísticas locais quando a IA retorna texto não JSON.
    }

    return {
      fullText: result.text,
      blocks: result.text
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean),
      confidence: 0.9,
      suggestedFields,
    };
  },

  /**
   * OCR rápido com Gemini Vision via Cloud Functions.
   * Mais flexível e com melhor entendimento de contexto clínico.
   */
  ocrWithGemini: async (file: File): Promise<{ text: string; structured: string }> => {
    const base64 = await fileToBase64(file);

    const prompt = `Você é um assistente de digitalização de documentos médicos/fisioterapêuticos.

Extraia e estruture o texto desta imagem de documento médico/prescrição/laudo.

Responda em JSON com a estrutura:
{
  "textoCompleto": "todo o texto encontrado",
  "tipo": "receita|laudo|encaminhamento|exame|outro",
  "data": "data do documento se encontrada",
  "medico": "nome do médico/profissional se encontrado",
  "crm": "número do CRM se encontrado",
  "paciente": "nome do paciente se encontrado",
  "diagnostico": "diagnóstico ou hipótese diagnóstica",
  "medicamentos": ["medicamento 1", "medicamento 2"],
  "restricoes": ["restrição 1"],
  "observacoes": "demais observações relevantes"
}

Se um campo não existir no documento, omita-o do JSON.`;

    const response = await generateContent([
      { inlineData: { mimeType: file.type as any, data: base64 } },
      { text: prompt },
    ]);

    const raw = response.text ?? "";
    // Remove markdown code blocks se presentes
    const jsonStr = raw.replace(/```json\n?|\n?```/g, "").trim();

    let structured = "";
    try {
      const parsed = JSON.parse(jsonStr);
      structured = JSON.stringify(parsed, null, 2);
    } catch {
      structured = raw;
    }

    return {
      text: raw,
      structured,
    };
  },
};
