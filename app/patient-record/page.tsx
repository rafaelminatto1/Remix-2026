"use client";

import { useState } from "react";
import InteractivePainMap, { type PainPoint } from "../../components/InteractivePainMap";
import { useAuth } from "../../hooks/useAuth";
import { useRouter, useSearchParams } from "../../hooks/useRouter";
import { patientAnalysisFlow, voiceEvolutionFlow } from "../../services/aiService";
import { createClinicalAnalysis, createClinicalEvolution } from "../../services/clinicalData";

// Mock data updated for 2D View
const MOCK_POINTS: PainPoint[] = [
  { id: "1", x: 60, y: 55, intensity: 8, type: "stabbing", muscleGroup: "Coxa Esq", angle: 0 },
  { id: "2", x: 45, y: 40, intensity: 4, type: "ache", muscleGroup: "Abdômen", angle: 0 },
];

export default function PatientRecordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile } = useAuth();
  const patientId = searchParams.get("patientId") || "current-patient-456";
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<{
    suggestions: string[];
    clinicalReasoning: string;
  } | null>(null);
  const [evolution, setEvolution] = useState<{
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
  } | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const handleSmartInsight = async () => {
    setIsAiLoading(true);
    try {
      // 1. Gera o Insight com Gemini via Vertex AI
      const result = await patientAnalysisFlow({
        diagnosis: "Dor lombar aguda com irradiação",
        patientHistory:
          "Paciente apresenta pontos de dor intensa na região da coxa esquerda e abdômen.",
      });
      setAiInsight(result);

      // 2. Salva o histórico estruturado. O adaptador local usa Firestore até
      // o SDK real do Firebase Data Connect ser gerado no pipeline.
      if (profile?.clinicId) {
        await createClinicalAnalysis({
          clinicId: profile.clinicId,
          patientId,
          diagnosis: result.clinicalReasoning,
          treatment: result.suggestions.join(" | "),
          analysisResult: result,
        });
      }
    } catch (_error) {
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleVoiceEvolution = async () => {
    setIsRecording(true);
    // Simulando 3 segundos de gravação
    setTimeout(async () => {
      try {
        const result = await voiceEvolutionFlow({
          transcript:
            "Paciente relata cansaço na perna esquerda. Realizado teste de força grau 4. Evolução positiva. Manter exercícios de fortalecimento e adicionar alongamento.",
        });
        setEvolution(result);

        // Salvar no banco
        if (profile?.clinicId) {
          await createClinicalEvolution({
            clinicId: profile.clinicId,
            patientId,
            physioId: user?.uid || "unknown",
            subjective: result.subjective,
            objective: result.objective,
            assessment: result.assessment,
            plan: result.plan,
            rawTranscript: "Paciente relata cansaço...",
          });
        }
      } catch (_e) {
      } finally {
        setIsRecording(false);
      }
    }, 3000);
  };

  return (
    <div className="bg-black min-h-screen text-white font-sans flex flex-col overflow-hidden selection:bg-[#007AFF] selection:text-white fixed inset-0 z-50">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 pt-12 bg-black border-b border-white/5 z-10 shrink-0">
        <button
          onClick={() => router.back()}
          className="flex items-center text-[#007AFF] text-lg group"
        >
          <svg
            className="w-6 h-6 mr-1 group-active:-translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path
              d="M15.75 19.5L8.25 12l7.5-7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </svg>
          Back
        </button>
        <h1 className="text-lg font-semibold tracking-wide">Patient Record</h1>
        {/* Invisible spacer to balance the flex layout */}
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar pb-24">
        {/* Pain Heatmap Section */}
        <section className="p-5">
          <h2 className="text-xl font-bold mb-4 text-white">Mapa de Dor Digital</h2>
          <div className="bg-[#1c1c1e] rounded-[20px] p-[20px] shadow-lg border border-white/5">
            <div className="relative w-full mb-4 overflow-hidden rounded-xl h-[400px] bg-slate-900">
              <span className="absolute top-3 left-4 text-xs font-semibold text-white/50 z-10 uppercase tracking-wide pointer-events-none">
                Sessão Atual
              </span>
              <InteractivePainMap initialPoints={MOCK_POINTS} readOnly={true} />
            </div>
            {/* Gradient Slider Legend */}
            <div className="mt-6">
              <div
                className="rounded-full w-full mb-2 h-4 relative"
                style={{
                  background: "linear-gradient(90deg, #3b82f6 0%, #eab308 50%, #ef4444 100%)",
                }}
              >
                {/* Mock Slider Thumb */}
                <div className="absolute top-1/2 left-[70%] -translate-y-1/2 w-6 h-6 bg-[#1c1c1e] border-[3px] border-white rounded-full shadow-lg"></div>
              </div>
              <div className="flex justify-between text-sm text-[#8e8e99] font-medium">
                <span>Leve</span>
                <span>Intensa</span>
              </div>
            </div>

            {/* Smart Insight Button */}
            <button
              onClick={handleSmartInsight}
              disabled={isAiLoading}
              className="mt-6 w-full py-4 bg-gradient-to-r from-[#007AFF] to-[#5856D6] rounded-2xl flex items-center justify-center space-x-3 shadow-lg shadow-[#007AFF]/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {isAiLoading ? (
                <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                  </svg>
                  <span className="font-bold tracking-tight text-white">SMART INSIGHTS IA</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Analysis Objective Section */}
        <section className="pl-5 mb-6">
          <h2 className="text-xl font-bold mb-4 text-white">Análise Objetiva</h2>
          <div className="flex space-x-4 overflow-x-auto no-scrollbar pr-5 pb-4">
            {/* Card 1: Flexão */}
            <article className="bg-[#1c1c1e] p-4 w-[160px] shrink-0 border border-white/5 relative overflow-hidden rounded-[20px]">
              <h3 className="text-base text-gray-300 font-medium mb-4">Flexão</h3>
              <div className="relative h-24 w-full">
                <div className="absolute top-0 w-full border-t border-dashed border-white/10"></div>
                <div className="absolute top-1/2 w-full border-t border-dashed border-orange-400/50"></div>
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-gray-500 font-mono">
                  <span>30</span>
                  <span>20</span>
                  <span>10</span>
                  <span>0</span>
                </div>
                <svg
                  className="absolute inset-0 w-full h-full pl-4 pb-2 overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="gradientLine" x1="0%" x2="100%" y1="0%" y2="0%">
                      <stop offset="0%" stopColor="#2E9AFE"></stop>
                      <stop offset="100%" stopColor="#38ef7d"></stop>
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="none"
                    points="0,80 40,60 80,50 120,20"
                    stroke="url(#gradientLine)"
                    strokeLinecap="round"
                    strokeWidth="3"
                  ></polyline>
                  <circle cx="120" cy="20" fill="#38ef7d" r="3"></circle>
                </svg>
                <div className="absolute bottom-[-10px] w-full flex justify-between pl-6 text-[10px] text-gray-500 font-mono">
                  <span>0</span>
                  <span>33</span>
                </div>
              </div>
            </article>

            {/* Card 2: Extensão */}
            <article className="bg-[#1c1c1e] p-4 w-[160px] shrink-0 border border-white/5 relative overflow-hidden rounded-[20px]">
              <h3 className="text-base text-gray-300 font-medium mb-4">Extensão</h3>
              <div className="relative h-24 w-full">
                <div className="absolute top-0 w-full border-t border-dashed border-white/10"></div>
                <div className="absolute top-1/2 w-full border-t border-dashed border-orange-400/50"></div>
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-gray-500 font-mono">
                  <span>30</span>
                  <span>20</span>
                  <span>10</span>
                  <span>0</span>
                </div>
                <svg
                  className="absolute inset-0 w-full h-full pl-4 pb-2 overflow-visible"
                  preserveAspectRatio="none"
                >
                  <polyline
                    fill="none"
                    points="0,90 30,70 70,60 120,30"
                    stroke="url(#gradientLine)"
                    strokeLinecap="round"
                    strokeWidth="3"
                  ></polyline>
                  <circle cx="120" cy="30" fill="#38ef7d" r="3"></circle>
                </svg>
                <div className="absolute bottom-[-10px] w-full flex justify-between pl-6 text-[10px] text-gray-500 font-mono">
                  <span>0</span>
                  <span>53</span>
                </div>
              </div>
            </article>

            {/* Card 3: Edema */}
            <article className="bg-[#1c1c1e] p-4 w-[140px] shrink-0 border border-white/5 flex flex-col items-center justify-center rounded-[20px]">
              <h3 className="text-base text-gray-300 font-medium mb-3 self-start w-full">Edema</h3>
              <div
                className="relative w-[80px] h-[80px] rounded-full flex items-center justify-center"
                style={{ background: "conic-gradient(#06b6d4 0deg, #2575fc 120deg, #222 120deg)" }}
              >
                <div className="absolute w-[60px] h-[60px] bg-[#1c1c1e] rounded-full"></div>
                <div className="z-10 flex flex-col items-center">
                  <span className="text-2xl font-bold text-white leading-none">33</span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-tight">
                    Redução
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Voice Evolution Section */}
        <section className="p-5">
          <h2 className="text-xl font-bold mb-4 text-white">Evolução por Voz (SOAP)</h2>
          <div className="bg-[#1c1c1e] rounded-[24px] p-6 border border-white/5 relative overflow-hidden group">
            {!evolution ? (
              <div className="flex flex-col items-center justify-center py-8">
                <button
                  onClick={handleVoiceEvolution}
                  disabled={isRecording}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording ? "bg-red-500 animate-pulse scale-110" : "bg-blue-500/20 hover:bg-blue-500/30"}`}
                >
                  <svg
                    className={`w-10 h-10 ${isRecording ? "text-white" : "text-blue-400"}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"></path>
                    <path d="M19 10v1a7 7 0 01-14 0v-1M12 19v4M8 23h8"></path>
                  </svg>
                </button>
                <p className="mt-4 text-white/40 text-sm font-medium">
                  {isRecording ? "Ouvindo e transcrevendo..." : "Toque para narrar a evolução"}
                </p>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
                    SOAP GERADO POR IA
                  </span>
                  <button
                    onClick={() => setEvolution(null)}
                    className="text-white/20 hover:text-white/40"
                  >
                    Limpar
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: "S", title: "Subjective", val: evolution.subjective },
                    { label: "O", title: "Objective", val: evolution.objective },
                    { label: "A", title: "Assessment", val: evolution.assessment },
                    { label: "P", title: "Plan", val: evolution.plan },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="bg-white/5 rounded-xl p-4 border border-white/5"
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="w-5 h-5 flex items-center justify-center rounded bg-blue-500 text-[10px] font-black">
                          {item.label}
                        </span>
                        <span className="text-xs font-bold text-white/60 uppercase tracking-tighter">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-sm text-white/90 leading-snug">{item.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-[#15151a]/95 backdrop-blur-md border-t border-white/10 pb-6 pt-3 px-6 z-50">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <button className="flex flex-col items-center justify-center text-[#007AFF] space-y-1">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z"></path>
              <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z"></path>
            </svg>
          </button>
          <button className="flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
          </button>
          <button className="flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
          </button>
          <button className="flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.212 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
              <path
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
          </button>
        </div>
        <div className="w-1/3 h-1 bg-white/20 rounded-full mx-auto mt-4"></div>
      </nav>

      {/* AI Insight Modal (Glassmorphism) */}
      {aiInsight && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-lg bg-[#1c1c1e]/80 backdrop-blur-2xl border border-white/10 rounded-[32px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-500">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></path>
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent italic">
                    Assistente Clínico
                  </h2>
                </div>
                <button
                  onClick={() => setAiInsight(null)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <svg
                    className="w-6 h-6 text-white/40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 18L18 6M6 6l12 12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                  </svg>
                </button>
              </div>

              <div className="space-y-6 max-h-[60vh] overflow-y-auto no-scrollbar pr-2">
                <div>
                  <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">
                    Raciocínio Clínico
                  </h3>
                  <p className="text-white/80 leading-relaxed text-sm bg-white/5 p-4 rounded-2xl border border-white/5">
                    {aiInsight.clinicalReasoning}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">
                    Condutas Sugeridas
                  </h3>
                  <div className="space-y-3">
                    {aiInsight.suggestions.map((s, i) => (
                      <div key={i} className="flex items-start space-x-3 group">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                        <span className="text-white leading-tight font-medium">{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setAiInsight(null)}
                className="mt-8 w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-white/90 transition-colors"
              >
                ENTENDIDO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
