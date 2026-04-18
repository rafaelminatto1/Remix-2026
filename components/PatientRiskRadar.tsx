"use client";

import { useEffect, useState } from "react";
import { generateText } from "../app/actions/ai";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import {
  AlertTriangleIcon,
  ChevronRightIcon,
  MessageCircleIcon,
  SparklesIcon,
  TrendingDownIcon,
  XIcon,
} from "./Icons";

interface RiskPatient {
  id: string;
  name: string;
  riskScore: number; // 0-100
  riskLevel: "critical" | "high" | "medium";
  daysSinceLastSession: number;
  missedAppointments: number;
  totalSessions: number;
  diagnosis: string;
  phone?: string;
  aiReason?: string;
}

interface PatientRiskRadarProps {
  patients?: Array<{
    id: string;
    name: string;
    phone?: string;
    diagnosis?: string;
    lastSessionDate?: string;
    totalSessions?: number;
    missedAppointments?: number;
  }>;
}

function _calculateRiskScore(patient: PatientRiskRadarProps["patients"][0]): number {
  let score = 0;

  // Days since last session (max 40 points)
  const daysSince = patient.lastSessionDate
    ? Math.floor((Date.now() - new Date(patient.lastSessionDate).getTime()) / (1000 * 60 * 60 * 24))
    : 30;
  score += Math.min(40, daysSince * 1.5);

  // Missed appointments ratio (max 40 points)
  const missedRatio = patient.totalSessions
    ? (patient.missedAppointments || 0) / Math.max(patient.totalSessions, 1)
    : 0;
  score += missedRatio * 40;

  // Few sessions (max 20 points — early churn risk)
  if ((patient.totalSessions || 0) < 5) score += 20;
  else if ((patient.totalSessions || 0) < 10) score += 10;

  return Math.min(100, Math.round(score));
}

const riskConfig = {
  critical: {
    label: "Crítico",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    dot: "bg-red-500",
    badge: "bg-red-100 text-red-700",
  },
  high: {
    label: "Alto",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700",
  },
  medium: {
    label: "Médio",
    color: "text-yellow-600",
    bg: "bg-yellow-50 border-yellow-200",
    dot: "bg-yellow-400",
    badge: "bg-yellow-100 text-yellow-700",
  },
};

export default function PatientRiskRadar() {
  const { profile } = useAuth();
  const [atRiskPatients, setAtRiskPatients] = useState<RiskPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<RiskPatient | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState("");

  useEffect(() => {
    if (!profile?.clinicId) return;

    const load = async () => {
      setLoading(true);
      try {
        const data = await api.patients.getAtRisk(profile.clinicId);
        setAtRiskPatients(data as RiskPatient[]);
      } catch (_e) {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [profile?.clinicId]);

  const handleGenerateMessage = async (patient: RiskPatient) => {
    setLoadingAction(patient.id);
    setSelectedPatient(patient);
    try {
      const result = await generateText(
        `Crie uma mensagem de WhatsApp curta, empática e profissional para reengajar o paciente "${patient.name}" 
        que tem diagnóstico de "${patient.diagnosis}" e não comparece há ${patient.daysSinceLastSession} dias. 
        Motivo do risco: "${patient.aiReason}". 
        A mensagem deve ter no máximo 3 linhas, tom acolhedor, incluir o nome do paciente e convidar para retomar o tratamento. 
        Use 1 emoji relevante. Responda apenas com o texto da mensagem.`
      );
      setAiMessage(
        "text" in result && typeof result.text === "string"
          ? result.text
          : "Não foi possível gerar a mensagem."
      );
    } catch {
      setAiMessage("Erro ao gerar mensagem. Tente novamente.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSendWhatsApp = (patient: RiskPatient, message: string) => {
    if (!patient.phone) return;
    const encodedMsg = encodeURIComponent(
      message ||
        `Olá ${patient.name}! 👋 Sentimos sua falta! Que tal remarcarmos sua sessão? Estamos aqui para te ajudar a continuar evoluindo. 💪`
    );
    window.open(`https://wa.me/55${patient.phone.replace(/\D/g, "")}?text=${encodedMsg}`, "_blank");
  };

  const criticalCount = atRiskPatients.filter((p) => p.riskLevel === "critical").length;

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <TrendingDownIcon className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Radar de Abandono
              <SparklesIcon className="w-3.5 h-3.5 text-indigo-500" />
            </h3>
            <p className="text-[11px] text-slate-500">
              IA Preditiva · {atRiskPatients.length} pacientes em risco
            </p>
          </div>
        </div>
        {criticalCount > 0 && (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full animate-pulse">
            <AlertTriangleIcon className="w-3 h-3" />
            {criticalCount} CRÍTICO{criticalCount > 1 ? "S" : ""}
          </span>
        )}
      </div>

      {/* Risk List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-8 text-center text-slate-400 text-xs animate-pulse">
            Analisando base de pacientes...
          </div>
        ) : atRiskPatients.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs italic">
            Nenhum paciente em risco crítico detectado.
          </div>
        ) : (
          atRiskPatients.map((patient) => {
            const cfg = riskConfig[patient.riskLevel];
            return (
              <div
                key={patient.id}
                className={`rounded-xl border p-4 transition-all hover:shadow-sm ${cfg.bg}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* Risk Score Ring */}
                    <div className="relative w-11 h-11 shrink-0">
                      <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r="15.9"
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth="3"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.9"
                          fill="none"
                          stroke={
                            patient.riskLevel === "critical"
                              ? "#dc2626"
                              : patient.riskLevel === "high"
                                ? "#d97706"
                                : "#eab308"
                          }
                          strokeWidth="3"
                          strokeDasharray={`${patient.riskScore} ${100 - patient.riskScore}`}
                          strokeDashoffset="0"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-700">
                        {patient.riskScore}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm text-slate-800 truncate">{patient.name}</p>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}
                        >
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {patient.diagnosis}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Última sessão:{" "}
                        <strong className={cfg.color}>
                          {patient.daysSinceLastSession} dias atrás
                        </strong>{" "}
                        · {patient.missedAppointments} falta
                        {patient.missedAppointments !== 1 ? "s" : ""}
                      </p>
                      {patient.aiReason && (
                        <p className="text-[10px] text-slate-500 italic mt-1 leading-tight">
                          🧠 {patient.aiReason}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => handleGenerateMessage(patient)}
                      disabled={loadingAction === patient.id}
                      title="Gerar mensagem com IA"
                      className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      {loadingAction === patient.id ? (
                        <SparklesIcon className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <SparklesIcon className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleSendWhatsApp(patient, aiMessage)}
                      title="Enviar WhatsApp"
                      className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                    >
                      <MessageCircleIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* AI Message Preview */}
                {selectedPatient?.id === patient.id && aiMessage && (
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-wide">
                        ✨ Mensagem Gerada pela IA
                      </p>
                      <button
                        onClick={() => {
                          setSelectedPatient(null);
                          setAiMessage("");
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded"
                      >
                        <XIcon className="w-3 h-3 text-slate-400" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 bg-white rounded-lg p-3 border border-slate-200 leading-relaxed">
                      {aiMessage}
                    </p>
                    <button
                      onClick={() => handleSendWhatsApp(patient, aiMessage)}
                      className="mt-2 w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircleIcon className="w-3.5 h-3.5" />
                      Enviar esta mensagem pelo WhatsApp
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <button className="mt-4 w-full py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl flex items-center justify-center gap-1.5 transition-colors">
        Ver todos os pacientes em risco <ChevronRightIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
