"use client";

import { collection, getDocs, query, where } from "firebase/firestore";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "../hooks/useRouter";
import { db } from "../lib/firebase";
import { generateText } from "../services/aiService";
import { api } from "../services/api";
import { whatsapp } from "../services/whatsapp";
import type { Patient, Prescription, Session } from "../types";
import DocumentScanner from "./DocumentScanner";
import {
  AlertCircleIcon,
  CalendarIcon,
  CameraIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardListIcon,
  DumbbellIcon,
  FileIcon,
  FileTextIcon,
  MessageCircleIcon,
  PackageIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  UsersIcon,
  VideoIcon,
  WalletIcon,
  XIcon,
} from "./Icons";
import PatientEvolutionChart from "./PatientEvolutionChart";

// Common tags for autocomplete
const SUGGESTED_TAGS = [
  "Pós-Op",
  "Joelho",
  "Ombro",
  "Coluna",
  "Lombar",
  "Cervical",
  "Atleta",
  "Idoso",
  "Neurológico",
  "Pediatria",
  "Gestante",
  "Dor Crônica",
  "VIP",
  "Particular",
  "Alta Médica",
  "Alergia",
  "Risco de Queda",
  "Hipertenso",
  "Diabético",
];

// Helper for consistent tag colors
const getTagColor = (tag: string) => {
  const colors = [
    "bg-blue-50 text-blue-700 border-blue-100",
    "bg-purple-50 text-purple-700 border-purple-100",
    "bg-emerald-50 text-emerald-700 border-emerald-100",
    "bg-amber-50 text-amber-700 border-amber-100",
    "bg-rose-50 text-rose-700 border-rose-100",
    "bg-indigo-50 text-indigo-700 border-indigo-100",
    "bg-cyan-50 text-cyan-700 border-cyan-100",
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

interface PatientDetailsProps {
  patientId: string;
  onBack: () => void;
}

const PatientDetails: React.FC<PatientDetailsProps> = ({ patientId, onBack }) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    | "timeline"
    | "biomechanics"
    | "prescriptions"
    | "info"
    | "analysis"
    | "financial"
    | "files"
    | "anamnese"
  >("timeline");
  const [anamneseResponses, setAnamneseResponses] = useState<any[]>([]);
  const [portalLinkCopied, setPortalLinkCopied] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Data State
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patientFiles, setPatientFiles] = useState<any[]>([]);

  // Tag Management State
  const [tags, setTags] = useState<string[]>([]);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [_filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const tagInputRef = useRef<HTMLInputElement>(null);

  // Pagination State
  const [currentPage, _setCurrentPage] = useState(1);
  const sessionsPerPage = 5;

  // Inline Edit State
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalValue, setNewGoalValue] = useState("");
  const [isAddingPathology, setIsAddingPathology] = useState(false);
  const [newPathologyValue, setNewPathologyValue] = useState("");

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [pData, sData, presData, apptsData, filesData, anamneseSnap] = await Promise.all([
          api.patients.get(patientId),
          api.sessions.list(patientId),
          api.prescriptions.list(patientId),
          api.appointments.list(),
          api.files.list(patientId),
          getDocs(query(collection(db, "anamnese_responses"), where("patientId", "==", patientId))),
        ]);
        if (pData) {
          setPatient(pData);
          setTags(pData.tags || []);
        }
        setSessions(sData);
        setPrescriptions(presData);
        setAppointments(apptsData.filter((a) => a.patientId === (patientId as any)));
        setPatientFiles(filesData);
        setAnamneseResponses(anamneseSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (_e) {
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [patientId]);

  const handleUpdatePatient = async (updates: Partial<Patient>) => {
    if (!patient) return;
    try {
      const updatedPatient = { ...patient, ...updates };
      setPatient(updatedPatient);
      await api.patients.update(patient.id, updates);
      toast.success("Dados atualizados com sucesso!");
    } catch (_error) {
      toast.error("Erro ao atualizar dados.");
      const pData = await api.patients.get(patientId);
      if (pData) setPatient(pData);
    }
  };

  const handleAddGoal = async () => {
    if (!newGoalValue.trim() || !patient) return;
    const newGoal = {
      id: Math.random().toString(36).substr(2, 9),
      description: newGoalValue,
      progress: 0,
    };
    const newGoals = [...(patient.goals || []), newGoal];
    await handleUpdatePatient({ goals: newGoals });
    setNewGoalValue("");
    setIsAddingGoal(false);
  };

  const handleAddPathology = async () => {
    if (!newPathologyValue.trim() || !patient) return;
    const newPathology = {
      id: Math.random().toString(36).substr(2, 9),
      name: newPathologyValue,
      status: "active" as const,
    };
    const newPathologies = [...(patient.pathologies || []), newPathology];
    await handleUpdatePatient({ pathologies: newPathologies });
    setNewPathologyValue("");
    setIsAddingPathology(false);
  };

  const togglePathologyStatus = async (id: string) => {
    if (!patient) return;
    const newPathologies = patient.pathologies?.map((p) =>
      p.id === id ? { ...p, status: p.status === "active" ? "resolved" : "active" } : p
    );
    await handleUpdatePatient({ pathologies: newPathologies as any });
  };

  // --- Helpers e Componentes Internos para UX ---

  const formatPhone = (val: string) => {
    const v = val.replace(/\D/g, "");
    if (v.length <= 10) return v.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
    return v.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  };

  const EditableField = ({
    value,
    onSave,
    label,
    type = "text",
    className = "",
    icon: Icon,
    displayValue,
  }: {
    value: string;
    onSave: (val: string) => void;
    label?: string;
    type?: string;
    className?: string;
    icon?: any;
    displayValue?: string;
  }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value);

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        onSave(tempValue);
        setIsEditing(false);
      } else if (e.key === "Escape") {
        setTempValue(value);
        setIsEditing(false);
      }
    };

    if (isEditing) {
      return (
        <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
          <input
            type={type}
            className={`border-b-2 border-primary outline-none bg-blue-50/50 px-1 rounded-t-sm transition-all focus:ring-0 ${className}`}
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            onBlur={() => {
              onSave(tempValue);
              setIsEditing(false);
            }}
            onKeyDown={handleKeyDown}
          />
        </div>
      );
    }

    return (
      <div
        onClick={() => {
          setIsEditing(true);
          setTempValue(value);
        }}
        className={`group flex items-center gap-1.5 cursor-pointer hover:text-primary transition-colors border-b border-transparent hover:border-primary/20 border-dashed ${className}`}
      >
        {Icon && (
          <Icon className="w-3.5 h-3.5 opacity-70 group-hover:text-primary transition-colors" />
        )}
        <span className="truncate">{displayValue || value || label}</span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <svg
            className="w-3 h-3 text-slate-400 group-hover:text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
        </div>
      </div>
    );
  };

  const handleNewEvolution = () => {
    router.push(`/patients/${patientId}/evolution`);
  };

  const handleNewAssessment = () => {
    router.push(`/assessments/new?patientId=${patientId}`);
  };

  const _handleEditEvolution = (sessionId: string) => {
    router.push(`/patients/${patientId}/evolution?sessionId=${sessionId}`);
  };

  const _handleDuplicateEvolution = async (session: Session) => {
    try {
      const newSession = await api.sessions.create({
        ...session,
        id: undefined,
        date: new Date().toISOString().split("T")[0],
      } as any);
      setSessions([newSession, ...sessions]);
      toast.success("Sessão duplicada com sucesso!");
    } catch (_error) {
      toast.error("Erro ao duplicar sessão.");
    }
  };

  useEffect(() => {
    if (newTag) {
      const filtered = SUGGESTED_TAGS.filter(
        (t) => t.toLowerCase().includes(newTag.toLowerCase()) && !tags.includes(t)
      );
      setFilteredSuggestions(filtered);
    } else {
      setFilteredSuggestions([]);
    }
  }, [newTag, tags]);

  const handleAddTag = async (tagToAdd?: string) => {
    const tag = tagToAdd || newTag.trim();
    if (tag && !tags.includes(tag)) {
      const newTags = [...tags, tag];
      setTags(newTags);
      setNewTag("");
      setFilteredSuggestions([]);

      if (patient) {
        await api.patients.update(patient.id, { tags: newTags });
        toast.success("Tags atualizadas");
      }
    }
    if (!tagToAdd) {
      setIsAddingTag(false);
    } else {
      tagInputRef.current?.focus();
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);
    setTags(newTags);
    if (patient) {
      await api.patients.update(patient.id, { tags: newTags });
    }
  };

  const generateClinicalSummary = async () => {
    if (!patient) return;
    setIsGeneratingSummary(true);
    try {
      const historyText = sessions
        .map((s) => `Data: ${s.date}, EVA: ${s.evaScore}, Notas: ${s.notes}`)
        .join("\n---\n");

      const prompt = `Atue como um fisioterapeuta sênior. Analise o seguinte histórico de evoluções do paciente ${patient.name} (${tags.join(", ")}).
          Gere um resumo clínico executivo curto (máx 3 parágrafos) destacando tendências e recomendações.
          Histórico:\n${historyText}`;

      const response = await generateText(prompt);

      setAiSummary(response.text || "Não foi possível gerar o resumo.");
    } catch (_e) {
      setAiSummary("Erro ao conectar com a IA para gerar o resumo.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const calculateDaysPostOp = (dateStr?: string) => {
    if (!dateStr) return null;
    const surgeryDate = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - surgeryDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-400">Carregando dados do paciente...</div>;
  }

  if (!patient) {
    return <div className="p-12 text-center text-red-400">Paciente não encontrado.</div>;
  }

  const chartData = sessions.map((s) => ({
    date: new Date(s.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    value: s.evaScore || 0,
    note: `${(s.notes || "").substring(0, 30)}...`,
  }));

  const daysSinceSurgery = patient.surgeries?.[0]
    ? calculateDaysPostOp(patient.surgeries[0].date)
    : null;

  return (
    <div className="space-y-6 relative">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <button
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-primary mb-4 flex items-center gap-1"
        >
          ← Voltar para Lista
        </button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <UsersIcon className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 group">
                <EditableField
                  value={patient.name}
                  onSave={(val) => handleUpdatePatient({ name: val })}
                  className="text-2xl font-bold text-slate-900"
                />
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-slate-500">
                <EditableField
                  value={patient.email || ""}
                  label="Adicionar e-mail"
                  icon={MessageCircleIcon}
                  onSave={(val) => handleUpdatePatient({ email: val })}
                />

                <EditableField
                  value={patient.phone || ""}
                  displayValue={patient.phone ? formatPhone(patient.phone) : undefined}
                  label="Adicionar telefone"
                  icon={UsersIcon}
                  onSave={(val) => handleUpdatePatient({ phone: val })}
                />

                <EditableField
                  value={patient.birthDate || ""}
                  displayValue={
                    patient.birthDate ? `${calculateAge(patient.birthDate)} anos` : undefined
                  }
                  label="Definir data de nasc."
                  type="date"
                  icon={CalendarIcon}
                  onSave={(val) => handleUpdatePatient({ birthDate: val })}
                />
              </div>

              <div className="flex gap-2 mt-3 flex-wrap items-center">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className={`group px-2 py-0.5 text-xs rounded-md border font-medium flex items-center gap-1 cursor-default ${getTagColor(tag)}`}
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="opacity-0 group-hover:opacity-100 hover:text-slate-900 focus:opacity-100 transition-opacity focus:outline-none"
                      title="Remover tag"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {isAddingTag ? (
                  <div className="relative">
                    <input
                      ref={tagInputRef}
                      type="text"
                      className="px-2 py-0.5 text-xs border border-slate-300 rounded-md outline-none focus:border-primary w-32 shadow-sm"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onBlur={() => setTimeout(() => setIsAddingTag(false), 200)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                      placeholder="Nova tag..."
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingTag(true)}
                    className="px-2 py-0.5 text-xs border border-dashed border-slate-300 text-slate-500 rounded-md hover:border-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1 hover:bg-slate-50"
                  >
                    <PlusIcon className="w-3 h-3" /> Adicionar
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 flex-wrap md:flex-nowrap">
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2"
            >
              <VideoIcon className="w-4 h-4 text-primary" /> App
            </button>

            <button
              onClick={handleNewAssessment}
              className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-100 rounded-lg text-sm font-bold hover:bg-purple-100 transition-colors flex items-center gap-2"
            >
              <SparklesIcon className="w-4 h-4" /> Nova Avaliação
            </button>

            <button
              onClick={handleNewEvolution}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-sky-600 shadow-sm flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" /> Evolução (SOAP)
            </button>
          </div>
        </div>
      </div>

      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden relative">
            <button
              onClick={() => setShowInviteModal(false)}
              className="absolute top-4 right-4 text-white hover:text-white/80 z-20"
            >
              <XIcon className="w-6 h-6" />
            </button>
            <div className="bg-gradient-to-br from-primary to-blue-600 p-6 text-white text-center relative">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                <VideoIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold">FisioFlow App</h3>
              <p className="text-sm text-blue-100 mt-1">Portal do Paciente</p>
            </div>
            <div className="p-6 text-center space-y-4">
              <p className="text-sm text-slate-600">
                Compartilhe o portal do paciente para que ele acesse seus exercícios e evoluções.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-500 font-mono break-all text-left">
                {`${window.location.origin}/patient-app?patientId=${patient.id}`}
              </div>
              <div className="flex flex-col gap-2">
                <button
                  className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                  onClick={async () => {
                    const link = `${window.location.origin}/patient-app?patientId=${patient.id}`;
                    const msg = `Olá, ${patient.name.split(" ")[0]}! 👋 Acesse seu portal de fisioterapia: ${link}`;
                    try {
                      if (patient.phone) await whatsapp.replyFreeText(patient.phone, msg);
                      toast.success("Link enviado via WhatsApp!");
                    } catch {
                      toast.error("Erro ao enviar. Copie o link manualmente.");
                    }
                    setShowInviteModal(false);
                  }}
                >
                  <MessageCircleIcon className="w-4 h-4" /> Enviar Link via WhatsApp
                </button>
                <button
                  className="w-full py-2.5 border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                  onClick={() => {
                    const link = `${window.location.origin}/patient-app?patientId=${patient.id}`;
                    navigator.clipboard.writeText(link);
                    setPortalLinkCopied(true);
                    setTimeout(() => setPortalLinkCopied(false), 2000);
                    toast.success("Link copiado!");
                  }}
                >
                  {portalLinkCopied ? "✓ Copiado!" : "📋 Copiar Link"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {daysSinceSurgery !== null && (
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <CalendarIcon className="w-12 h-12 text-blue-500" />
            </div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Cronômetro Cirúrgico
            </h3>
            <div>
              <div className="text-2xl font-bold text-slate-800">{daysSinceSurgery} Dias</div>
              <p className="text-sm text-slate-500 truncate">{patient.surgeries?.[0].name}</p>
            </div>
          </div>
        )}

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex justify-between items-center">
            Metas Terapêuticas
            {!isAddingGoal ? (
              <button
                onClick={() => setIsAddingGoal(true)}
                className="text-primary cursor-pointer hover:underline text-[10px] font-bold flex items-center gap-1"
              >
                <PlusIcon className="w-3 h-3" /> NOVA
              </button>
            ) : (
              <div className="flex gap-1 animate-in fade-in slide-in-from-right-2">
                <button
                  onClick={handleAddGoal}
                  className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors"
                >
                  <CheckIcon className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setIsAddingGoal(false)}
                  className="p-1 bg-rose-50 text-rose-600 rounded hover:bg-rose-100 transition-colors"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </div>
            )}
          </h3>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[80px] custom-scrollbar pr-1">
            {isAddingGoal && (
              <input
                className="w-full text-xs p-1.5 border-2 border-primary/20 rounded-lg outline-none mb-2 focus:border-primary transition-all animate-in slide-in-from-top-1"
                placeholder="Ex: Melhorar amplitude de flexão"
                value={newGoalValue}
                onChange={(e) => setNewGoalValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddGoal();
                  if (e.key === "Escape") setIsAddingGoal(false);
                }}
              />
            )}
            {patient.goals?.map((goal) => (
              <div key={goal.id} className="group relative">
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 truncate pr-4">
                    {goal.description}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 rounded-full">
                      {goal.progress}%
                    </span>
                    <button
                      onClick={() => {
                        const newGoals = patient.goals?.filter((g) => g.id !== goal.id);
                        handleUpdatePatient({ goals: newGoals });
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all transform hover:scale-110"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div
                  className="w-full bg-slate-100 h-2 rounded-full overflow-hidden cursor-pointer relative group/bar"
                  onClick={() => {
                    const newProgress = goal.progress + 25 > 100 ? 0 : goal.progress + 25;
                    const newGoals = patient.goals?.map((g) =>
                      g.id === goal.id ? { ...g, progress: newProgress } : g
                    );
                    handleUpdatePatient({ goals: newGoals });
                  }}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${goal.progress >= 100 ? "bg-emerald-500" : "bg-primary"}`}
                    style={{ width: `${goal.progress}%` }}
                  ></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none">
                    <span className="text-[8px] font-bold text-white drop-shadow-sm">+25%</span>
                  </div>
                </div>
              </div>
            ))}
            {(!patient.goals || patient.goals.length === 0) && !isAddingGoal && (
              <p className="text-xs text-slate-400 italic flex items-center gap-2 py-2">
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                Nenhuma meta definida.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex justify-between items-center">
            Patologias Ativas
            {!isAddingPathology ? (
              <button
                onClick={() => setIsAddingPathology(true)}
                className="text-primary cursor-pointer hover:underline text-[10px] font-bold flex items-center gap-1"
              >
                <PlusIcon className="w-3 h-3" /> NOVA
              </button>
            ) : (
              <div className="flex gap-1 animate-in fade-in slide-in-from-right-2">
                <button
                  onClick={handleAddPathology}
                  className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors"
                >
                  <CheckIcon className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setIsAddingPathology(false)}
                  className="p-1 bg-rose-50 text-rose-600 rounded hover:bg-rose-100 transition-colors"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </div>
            )}
          </h3>
          <div className="flex flex-wrap gap-2">
            {isAddingPathology && (
              <input
                className="w-full text-xs p-1.5 border-2 border-primary/20 rounded-lg outline-none mb-2 focus:border-primary transition-all animate-in slide-in-from-top-1"
                placeholder="Ex: Hérnia de Disco L4-L5"
                value={newPathologyValue}
                onChange={(e) => setNewPathologyValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddPathology();
                  if (e.key === "Escape") setIsAddingPathology(false);
                }}
              />
            )}
            {patient.pathologies?.map((p) => (
              <div key={p.id} className="group relative">
                <span
                  onClick={() => togglePathologyStatus(p.id)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer transition-all duration-200 ${
                    p.status === "active"
                      ? "bg-red-50 text-red-700 border-red-100 hover:bg-red-100 hover:border-red-200"
                      : "bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100 hover:border-slate-200"
                  }`}
                >
                  {p.status === "active" ? (
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                  ) : (
                    <CheckCircleIcon className="w-3 h-3 text-slate-400" />
                  )}
                  {p.name}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newPathologies = patient.pathologies?.filter(
                        (path) => path.id !== p.id
                      );
                      handleUpdatePatient({ pathologies: newPathologies });
                    }}
                    className="ml-1 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              </div>
            ))}
            {(!patient.pathologies || patient.pathologies.length === 0) && !isAddingPathology && (
              <p className="text-xs text-slate-400 italic flex items-center gap-2 py-1">
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                Sem patologias registradas.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="border-b border-slate-200 flex gap-6 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab("timeline")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === "timeline" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              Evoluções (SOAP)
            </button>
            <button
              onClick={() => setActiveTab("prescriptions")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "prescriptions" ? "border-purple-600 text-purple-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              <ClipboardListIcon className="w-4 h-4" /> Prescrições
            </button>
            <button
              onClick={() => setActiveTab("biomechanics")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "biomechanics" ? "border-orange-500 text-orange-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              <DumbbellIcon className="w-4 h-4" /> Biomecânica
            </button>
            <button
              onClick={() => setActiveTab("financial")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "financial" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              <WalletIcon className="w-4 h-4" /> Financeiro
            </button>
            <button
              onClick={() => setActiveTab("files")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "files" ? "border-blue-500 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              <FileIcon className="w-4 h-4" /> Documentos
            </button>
            <button
              onClick={() => setActiveTab("anamnese")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "anamnese" ? "border-teal-500 text-teal-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              <ClipboardListIcon className="w-4 h-4" /> Anamnese
              {anamneseResponses.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-700 rounded-full">
                  {anamneseResponses.length}
                </span>
              )}
            </button>
          </div>

          {activeTab === "timeline" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <div className="h-[300px]">
                <PatientEvolutionChart data={chartData} />
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-xl p-5 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-purple-700 font-bold text-sm">
                    <SparklesIcon className="w-4 h-4" />
                    Análise Inteligente de Progresso
                  </div>
                  {!aiSummary && (
                    <button
                      onClick={generateClinicalSummary}
                      disabled={isGeneratingSummary}
                      className="px-3 py-1.5 bg-white text-purple-700 text-xs font-semibold rounded-lg border border-purple-200 hover:bg-purple-50 transition-colors flex items-center gap-2 disabled:opacity-70"
                    >
                      {isGeneratingSummary ? "Analisando..." : "Gerar Resumo Clínico"}
                    </button>
                  )}
                </div>

                {aiSummary && (
                  <div className="bg-white/60 p-4 rounded-lg border border-purple-100/50 text-sm text-slate-700 leading-relaxed animate-in fade-in slide-in-from-top-2">
                    {aiSummary.split("\n").map((line, i) => (
                      <p key={i} className="mb-2 last:mb-0">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {sessions.length === 0 && (
                <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <FileTextIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhuma evolução registrada.</p>
                </div>
              )}

              {sessions
                .slice((currentPage - 1) * sessionsPerPage, currentPage * sessionsPerPage)
                .map((session, _index) => (
                  <div
                    key={session.id}
                    className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm relative group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-bold border border-blue-100 flex items-center gap-2">
                          <CalendarIcon className="w-4 h-4" />
                          {new Date(session.date).toLocaleDateString("pt-BR")}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-medium uppercase">
                          Dor (EVA)
                        </span>
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm ${
                            (session.evaScore || 0) > 7
                              ? "bg-red-500"
                              : (session.evaScore || 0) > 3
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          }`}
                        >
                          {session.evaScore || 0}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{session.notes}</p>
                  </div>
                ))}
            </div>
          )}

          {activeTab === "prescriptions" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-2">
              {prescriptions.length === 0 && (
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <DumbbellIcon className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                  <p className="text-slate-500">Nenhuma prescrição encontrada.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "biomechanics" && (
            <div className="space-y-6 animate-in fade-in zoom-in duration-200">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Mapa de Calor da Dor</h3>
                <div className="relative w-full overflow-hidden rounded-xl bg-slate-100 p-4 flex justify-center">
                  <img
                    alt="Pain Heatmap"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC1UnU9WAo1LG_Zq6r9GEA6dKKYDDiCtAqkCo6IamZCzQ8Y3ODqJkrAvvOR2rswAm5FXmPhI8DDeT9sAKMy9xANwubaqF7sfkN7WZDByI_C-HdcJdHfaqZOq-52FUO9hknlpBQZOZyxBwmrlJbbgGIVOCH8pNL4HWPTU6jHz3bgWwt5oytUqkhuHqhNkzodxdGadVfvSEqvunULUOVVvvuj6KYgiL_pwfv1dmXmC3s_8XVWVkNlagKist51W4AR78bslh3O3MPTo_cT"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "financial" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <PackageIcon className="w-5 h-5 text-indigo-500" />
                      <h3 className="text-sm font-bold text-slate-800">Saldo de Pacote</h3>
                    </div>
                    {(patient?.packageSessions || 0) <= 2 &&
                      (patient?.packageSessions || 0) > 0 && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full uppercase">
                          <AlertCircleIcon className="w-3 h-3" /> Acabando
                        </span>
                      )}
                    {(patient?.packageSessions || 0) === 0 && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full uppercase">
                        <XIcon className="w-3 h-3" /> Sem Saldo
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-black text-slate-900">
                      {patient?.packageSessions || 0}
                    </p>
                    <p className="text-sm font-medium text-slate-500">sessões restantes</p>
                  </div>

                  {(patient?.packageSessions || 0) <= 2 && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-start gap-2">
                      <AlertCircleIcon className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                      <p className="text-xs text-amber-800 font-medium">
                        O saldo de sessões está baixo. Lembre-se de oferecer a renovação do pacote
                        ao paciente na próxima consulta.
                      </p>
                    </div>
                  )}
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <WalletIcon className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-sm font-bold text-slate-800">LTV (Lifetime Value)</h3>
                  </div>
                  <p className="text-2xl font-black text-slate-900">
                    R${" "}
                    {appointments
                      .filter((a) => a.isPaid && a.sessionValue)
                      .reduce((acc, curr) => acc + (curr.sessionValue || 0), 0)
                      .toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "anamnese" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-2">
              {anamneseResponses.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400">
                  <ClipboardListIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">Nenhuma anamnese preenchida ainda.</p>
                  <p className="text-xs mt-1 text-slate-400">
                    Envie o formulário pelo módulo Anamnese Digital.
                  </p>
                </div>
              ) : (
                anamneseResponses.map((resp) => (
                  <div
                    key={resp.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    <div className="px-5 py-3 bg-teal-50 border-b border-teal-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                        Anamnese
                      </span>
                      <span className="text-xs text-teal-600">
                        {resp.submittedAt?.toDate
                          ? resp.submittedAt.toDate().toLocaleDateString("pt-BR")
                          : "—"}
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      {Object.entries(resp.answers || {}).map(([key, value]) => (
                        <div key={key}>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="text-sm text-slate-800 mt-0.5">{String(value) || "—"}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "files" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2 pb-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <CameraIcon className="w-4 h-4 text-primary" /> Novo Documento (OCR)
                  </h3>
                  <DocumentScanner
                    onExtracted={async (text, fields) => {
                      const newFile = await api.files.create({
                        patientId,
                        name: fields.titulo || "Documento Digitalizado",
                        fileType: "image",
                        url: "mock-url",
                        extractedText: text,
                        aiMetadata: fields,
                        category: fields.tipo || "Exame",
                      });
                      setPatientFiles((prev) => [newFile, ...prev]);
                    }}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <FileIcon className="w-4 h-4 text-primary" /> Arquivos Salvos
                  </h3>
                  <div className="space-y-3">
                    {patientFiles.length === 0 && (
                      <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400">
                        <FileIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">Nenhum documento anexado ainda.</p>
                      </div>
                    )}
                    {patientFiles.map((file) => (
                      <div
                        key={file.id}
                        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-start group hover:border-primary/30 transition-colors"
                      >
                        <div className="flex gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                            <FileIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{file.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-tight">
                              {file.category} •{" "}
                              {new Date(file.createdAt).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity items-center">
                          {file.category?.toLowerCase() === "foto" ? (
                            <button
                              onClick={() =>
                                router.push(
                                  `analysis/postural?patientId=${patientId}&imageUrl=${encodeURIComponent(file.url)}`
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg flex items-center gap-1 bg-indigo-50/50 hover:bg-indigo-100 transition-colors"
                              title="Analisar Postura"
                            >
                              <SparklesIcon className="w-4 h-4" />
                              <span className="text-xs font-bold px-1">Analisar</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => file.extractedText && alert(file.extractedText)}
                              className="p-1.5 text-slate-400 hover:text-primary rounded-lg"
                              title="Ver Texto Extraído"
                            >
                              <FileTextIcon className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={async () => {
                              await api.files.delete(file.id);
                              setPatientFiles((prev) => prev.filter((f) => f.id !== file.id));
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Próximo Agendamento</h3>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <CalendarIcon className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-blue-800">Em breve</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function calculateAge(birthDate: string) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default PatientDetails;
