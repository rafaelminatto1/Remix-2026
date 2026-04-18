"use client";

import { useState } from "react";
import {
  ActivityIcon,
  BrainCircuitIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  PrinterIcon,
  DownloadIcon as SaveIcon,
  SparklesIcon,
  TargetIcon,
  XIcon,
} from "../../components/Icons";
import { generateText } from "../actions/ai";

interface GeneratedProtocol {
  diagnosis: string;
  totalSessions: number;
  frequency: string;
  duration: string;
  objectives: string[];
  phases: Array<{
    name: string;
    sessions: string;
    focus: string;
    exercises: string[];
    goals: string[];
  }>;
  avoidList: string[];
  prognosticIndicators: string[];
  referralCriteria: string[];
  evidenceBase: string;
}

const DIAGNOSES = [
  "Lombalgia Crônica Inespecífica",
  "Síndrome do Manguito Rotador",
  "Gonartrose (Artrose de Joelho)",
  "Lombalgia Aguda",
  "Cervicalgia Crônica",
  "Hérnia de Disco Lombar",
  "Fascite Plantar",
  "Epicondilite Lateral (Cotovelo de Tenista)",
  "Síndrome do Túnel do Carpo",
  "Pós-Operatório de LCA",
  "Pós-Operatório de Artroplastia de Quadril",
  "AVC em Reabilitação",
  "Lesão Meniscal",
  "Tendinite Patelar",
  "Síndrome do Impacto do Ombro",
];

const PATIENT_PROFILES = [
  "Sedentário",
  "Ativo",
  "Atleta",
  "Idoso (60+)",
  "Jovem (< 30)",
  "Criança",
];
const SEVERITY_LEVELS = ["Leve", "Moderado", "Grave"];

function parseProtocolFromText(text: string): GeneratedProtocol | null {
  try {
    // Try to extract JSON from the text
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    // Try direct JSON parse
    const directMatch = text.match(/\{[\s\S]*\}/);
    if (directMatch) {
      return JSON.parse(directMatch[0]);
    }
    return null;
  } catch {
    return null;
  }
}

export default function ProtocolEnginePage() {
  const [selectedDiagnosis, setSelectedDiagnosis] = useState("");
  const [customDiagnosis, setCustomDiagnosis] = useState("");
  const [patientProfile, setPatientProfile] = useState("Ativo");
  const [severity, setSeverity] = useState("Moderado");
  const [comorbidities, setComorbidities] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [protocol, setProtocol] = useState<GeneratedProtocol | null>(null);
  const [_rawProtocol, setRawProtocol] = useState("");
  const [error, setError] = useState("");

  const diagnosis = customDiagnosis || selectedDiagnosis;

  const handleGenerate = async () => {
    if (!diagnosis) return;
    setIsGenerating(true);
    setError("");
    setProtocol(null);

    const prompt = `Você é um fisioterapeuta especialista baseado em evidências científicas. 
    Crie um protocolo clínico COMPLETO e DETALHADO para:
    
    - Diagnóstico: ${diagnosis}
    - Perfil do paciente: ${patientProfile}
    - Gravidade: ${severity}
    ${comorbidities ? `- Comorbidades: ${comorbidities}` : ""}
    
    Responda APENAS com um objeto JSON válido neste formato exato:
    \`\`\`json
    {
      "diagnosis": "${diagnosis}",
      "totalSessions": 20,
      "frequency": "2-3x por semana",
      "duration": "8-10 semanas",
      "objectives": ["objetivo 1", "objetivo 2", "objetivo 3"],
      "phases": [
        {
          "name": "Fase 1 - Nome da Fase",
          "sessions": "Sessões 1-6",
          "focus": "Descrição do foco desta fase",
          "exercises": ["exercício 1", "exercício 2", "exercício 3"],
          "goals": ["meta 1", "meta 2"]
        },
        {
          "name": "Fase 2 - Nome da Fase",
          "sessions": "Sessões 7-14",
          "focus": "Descrição do foco desta fase",
          "exercises": ["exercício 1", "exercício 2", "exercício 3"],
          "goals": ["meta 1", "meta 2"]
        },
        {
          "name": "Fase 3 - Alta e Prevenção",
          "sessions": "Sessões 15-20",
          "focus": "Retorno progressivo às atividades",
          "exercises": ["exercício 1", "exercício 2"],
          "goals": ["meta 1", "meta 2"]
        }
      ],
      "avoidList": ["contraindicação 1", "contraindicação 2"],
      "prognosticIndicators": ["indicador 1", "indicador 2"],
      "referralCriteria": ["critério de encaminhamento 1", "critério 2"],
      "evidenceBase": "Breve descrição das diretrizes e evidências científicas que embasam este protocolo (ex: NICE Guidelines, PEDro, Cochrane Reviews)."
    }
    \`\`\``;

    try {
      const result: any = await generateText(prompt);
      setRawProtocol(result.text || "");
      const parsed = parseProtocolFromText(result.text || "");
      if (parsed) {
        setProtocol(parsed);
      } else {
        setError("IA não retornou um formato válido. Tente novamente.");
      }
    } catch {
      setError("Erro ao conectar com a IA. Verifique sua conexão e tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
            <BrainCircuitIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Motor de Protocolos Clínicos
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Geração automática de protocolos baseados em evidência com IA Gemini
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Form */}
        <div className="lg:col-span-1 space-y-5">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardListIcon className="w-4 h-4 text-indigo-500" />
              Configurar Protocolo
            </h2>

            {/* Diagnosis Select */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Diagnóstico Principal *
              </label>
              <select
                value={selectedDiagnosis}
                onChange={(e) => {
                  setSelectedDiagnosis(e.target.value);
                  setCustomDiagnosis("");
                }}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="">Selecione ou digite abaixo...</option>
                {DIAGNOSES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Ou Digite o Diagnóstico
              </label>
              <input
                type="text"
                value={customDiagnosis}
                onChange={(e) => {
                  setCustomDiagnosis(e.target.value);
                  setSelectedDiagnosis("");
                }}
                placeholder="Ex: Espondilite Anquilosante..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>

            {/* Profile */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Perfil do Paciente
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {PATIENT_PROFILES.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPatientProfile(p)}
                    className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      patientProfile === p
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Gravidade
              </label>
              <div className="flex gap-2">
                {SEVERITY_LEVELS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSeverity(s)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                      severity === s
                        ? s === "Leve"
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : s === "Moderado"
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-red-500 text-white border-red-500"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Comorbidities */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Comorbidades (opcional)
              </label>
              <input
                type="text"
                value={comorbidities}
                onChange={(e) => setComorbidities(e.target.value)}
                placeholder="Ex: Diabetes, Hipertensão..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!diagnosis || isGenerating}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
            >
              {isGenerating ? (
                <>
                  <SparklesIcon className="w-4 h-4 animate-spin" />
                  Gerando Protocolo...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-4 h-4" />
                  Gerar Protocolo com IA
                </>
              )}
            </button>

            {error && <p className="text-xs text-red-600 text-center">{error}</p>}
          </div>

          {/* Tips */}
          <div className="glass-card rounded-2xl p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/40">
            <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-2">
              💡 Dicas de uso
            </p>
            <ul className="space-y-1">
              {[
                "Seja específico no diagnóstico para melhores resultados",
                "Adicione comorbidades para adaptar o protocolo",
                "O protocolo gerado é uma sugestão baseada em evidências",
                "Sempre revise e adapte ao contexto clínico real do paciente",
              ].map((tip, i) => (
                <li
                  key={i}
                  className="text-[11px] text-indigo-700 dark:text-indigo-400 flex items-start gap-1.5"
                >
                  <span className="shrink-0 mt-0.5">•</span> {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT: Protocol Result */}
        <div className="lg:col-span-2">
          {!protocol && !isGenerating && (
            <div className="glass-card rounded-2xl p-12 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-4">
                <BrainCircuitIcon className="w-8 h-8 text-indigo-500" />
              </div>
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">
                Protocolo Ainda Não Gerado
              </h3>
              <p className="text-sm text-slate-400 max-w-xs">
                Selecione um diagnóstico e clique em "Gerar Protocolo com IA" para obter um plano
                terapêutico completo.
              </p>
            </div>
          )}

          {isGenerating && (
            <div className="glass-card rounded-2xl p-12 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 bg-indigo-100 rounded-2xl animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <SparklesIcon className="w-8 h-8 text-indigo-600 animate-spin" />
                </div>
              </div>
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">
                Consultando Base de Evidências...
              </h3>
              <p className="text-sm text-slate-400">
                O Gemini está analisando guidelines e estudos clínicos para{" "}
                <strong>{diagnosis}</strong>
              </p>
              <div className="mt-4 flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {protocol && (
            <div className="space-y-4 animate-in fade-in duration-500">
              {/* Protocol Header */}
              <div className="glass-card rounded-2xl p-5 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-900/40">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <SparklesIcon className="w-4 h-4 text-indigo-500" />
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">
                        Protocolo Gerado por IA
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {protocol.diagnosis}
                    </h2>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        <strong>{protocol.totalSessions}</strong> sessões
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        <strong>{protocol.frequency}</strong>
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        <strong>{protocol.duration}</strong>
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handlePrint}
                      className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
                      title="Imprimir"
                    >
                      <PrinterIcon className="w-4 h-4 text-slate-600" />
                    </button>
                    <button
                      className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                      title="Salvar no prontuário"
                    >
                      <SaveIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Objectives */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <TargetIcon className="w-4 h-4 text-emerald-500" />
                  Objetivos Gerais
                </h3>
                <ul className="space-y-2">
                  {protocol.objectives?.map((obj, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckIcon className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Phases */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                  <ActivityIcon className="w-4 h-4 text-blue-500" />
                  Fases do Tratamento
                </h3>
                <div className="space-y-4">
                  {protocol.phases?.map((phase, i) => (
                    <div
                      key={i}
                      className="relative pl-6 pb-4 border-l-2 border-indigo-200 dark:border-indigo-800 last:border-0 last:pb-0"
                    >
                      <div className="absolute -left-[9px] top-0 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-[9px] font-black text-white">{i + 1}</span>
                      </div>
                      <div className="ml-2">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                            {phase.name}
                          </h4>
                          <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full font-bold">
                            {phase.sessions}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">{phase.focus}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                              Exercícios
                            </p>
                            <ul className="space-y-1">
                              {phase.exercises?.map((ex, j) => (
                                <li
                                  key={j}
                                  className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                                >
                                  <span className="text-indigo-400 shrink-0">›</span> {ex}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                              Metas da Fase
                            </p>
                            <ul className="space-y-1">
                              {phase.goals?.map((g, j) => (
                                <li
                                  key={j}
                                  className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                                >
                                  <CheckIcon className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />{" "}
                                  {g}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warnings & Evidence */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-4">
                  <h4 className="font-bold text-xs text-red-700 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                    <XIcon className="w-3.5 h-3.5" /> Contraindicações
                  </h4>
                  <ul className="space-y-1">
                    {protocol.avoidList?.map((a, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                      >
                        <span className="text-red-400 shrink-0">•</span> {a}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <h4 className="font-bold text-xs text-amber-700 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                    <ChevronRightIcon className="w-3.5 h-3.5" /> Critérios de Encaminhamento
                  </h4>
                  <ul className="space-y-1">
                    {protocol.referralCriteria?.map((r, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                      >
                        <span className="text-amber-400 shrink-0">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Evidence Base */}
              {protocol.evidenceBase && (
                <div className="glass-card rounded-2xl p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                    Base de Evidências
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {protocol.evidenceBase}
                  </p>
                  <p className="text-[10px] text-slate-400 italic mt-2">
                    ⚠️ Este protocolo é gerado por IA como sugestão clínica. Sempre adapte ao
                    contexto individual do paciente.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
