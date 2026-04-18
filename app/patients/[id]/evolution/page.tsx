"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import ClinicalTestsLibrary, { MOCK_TESTS } from "../../../../components/ClinicalTestsLibrary";
import ExercisesLibrary from "../../../../components/ExercisesLibrary";
import {
  ActivityIcon,
  BarChartIcon,
  CameraIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ClipboardListIcon,
  ClockIcon,
  DumbbellIcon,
  FileTextIcon,
  MessageCircleIcon,
  MicIcon,
  PlusIcon,
  RefreshCwIcon,
  ScissorsIcon,
  StethoscopeIcon,
  TargetIcon,
  TrashIcon,
  TrendingUpIcon,
  UploadCloudIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "../../../../components/Icons";
import InteractivePainMap, { type PainPoint } from "../../../../components/InteractivePainMap";
import RichTextEditor from "../../../../components/RichTextEditor";
import { useRouter } from "../../../../hooks/useRouter";
import { api } from "../../../../services/api";
import { whatsapp } from "../../../../services/whatsapp";
import { generateClinicalEvolution, transcribeAudio } from "../../../actions/ai";

const PAIN_QUALITIES = [
  "Pulsátil",
  "Latejante",
  "Queimação",
  "Fisgada",
  "Dormência",
  "Pontada",
  "Cólica",
  "Choque",
];
const AGGRAVATING = ["Movimento", "Carga", "Frio", "Calor", "Repouso", "Palpação", "Alongamento"];
const ALLEVIATING = [
  "Repouso",
  "Gelo",
  "Calor",
  "Elevação",
  "Massagem",
  "Medicamento",
  "Alongamento",
];

export default function EvolutionPage({
  params,
  searchParams,
}: {
  params?: { id: string };
  searchParams?: { sessionId?: string };
}) {
  const router = useRouter();
  const sessionId = searchParams?.sessionId;
  const patientId = params?.id || "1";

  // --- States ---
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "map" | "homecare" | "notes" | "tests" | "metrics" | "attachments" | "history"
  >("notes");

  // Notes States
  const [evolutionNotes, setEvolutionNotes] = useState("");
  const [isGeneratingEvolution, setIsGeneratingEvolution] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Pain Map States
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  // Home Care States
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([]);

  // Clinical Tests States
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>([]);

  const [patient, setPatient] = useState<any>(null);
  const [sessionsHistory, setSessionsHistory] = useState<any[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const HISTORY_ITEMS_PER_PAGE = 5;

  // Modals States
  const [isMedicalReturnModalOpen, setIsMedicalReturnModalOpen] = useState(false);
  const [isSurgeryModalOpen, setIsSurgeryModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Form States
  const [newMedicalReturn, setNewMedicalReturn] = useState({ date: "", notes: "" });
  const [newSurgery, setNewSurgery] = useState({ name: "", date: "" });
  const [newGoal, setNewGoal] = useState({ description: "", progress: 0 });

  const selectedPoint = painPoints.find((p) => p.id === selectedPointId);

  useEffect(() => {
    const loadData = async () => {
      try {
        const p = await api.patients.get(patientId);
        setPatient(p);

        const sessions = await api.sessions.list(patientId);
        setSessionsHistory(
          sessions.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
        );

        if (sessionId) {
          const session: any = await api.sessions.get(sessionId);
          if (session?.notes) setEvolutionNotes(session.notes);
          if (session?.painMap?.points) setPainPoints(session.painMap.points);
          if (session?.homeCareExercises) setSelectedExerciseIds(session.homeCareExercises);
          else if (session?.exercises) setSelectedExerciseIds(session.exercises);
          if (session?.clinicalTests) setSelectedTestIds(session.clinicalTests);
        } else if (painPoints.length === 0) {
          setPainPoints([
            {
              id: "demo1",
              x: 53,
              y: 70,
              angle: 0,
              intensity: 7,
              type: "Queimação",
              muscleGroup: "Joelho Esq.",
              agravantes: ["Movimento", "Carga"],
              aliviantes: ["Repouso", "Gelo"],
            },
          ]);
          setSelectedPointId("demo1");
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [patientId, sessionId, painPoints.length]);

  const updateSelectedPoint = (updates: Partial<PainPoint>) => {
    if (!selectedPointId) return;
    setPainPoints((prev) => prev.map((p) => (p.id === selectedPointId ? { ...p, ...updates } : p)));
  };

  const deletePoint = (id: string) => {
    setPainPoints((prev) => prev.filter((p) => p.id !== id));
    if (selectedPointId === id) setSelectedPointId(null);
  };

  const handleSaveMedicalReturn = async () => {
    if (!newMedicalReturn.date || !newMedicalReturn.notes) {
      toast.error("Preencha a data e as observações.");
      return;
    }
    const updatedPatient = {
      ...patient,
      medicalReturns: [
        ...(patient.medicalReturns || []),
        { id: Date.now().toString(), ...newMedicalReturn },
      ],
    };
    await api.patients.update(patientId, updatedPatient);
    setPatient(updatedPatient);
    setIsMedicalReturnModalOpen(false);
    setNewMedicalReturn({ date: "", notes: "" });
    toast.success("Retorno médico adicionado com sucesso!");
  };

  const handleSaveSurgery = async () => {
    if (!newSurgery.name || !newSurgery.date) {
      toast.error("Preencha o nome e a data da cirurgia.");
      return;
    }
    const updatedPatient = {
      ...patient,
      surgeries: [...(patient.surgeries || []), { id: Date.now().toString(), ...newSurgery }],
    };
    await api.patients.update(patientId, updatedPatient);
    setPatient(updatedPatient);
    setIsSurgeryModalOpen(false);
    setNewSurgery({ name: "", date: "" });
    toast.success("Cirurgia adicionada com sucesso!");
  };

  const handleSaveGoal = async () => {
    if (!newGoal.description) {
      toast.error("Preencha a descrição da meta.");
      return;
    }
    const updatedPatient = {
      ...patient,
      goals: [...(patient.goals || []), { id: Date.now().toString(), ...newGoal }],
    };
    await api.patients.update(patientId, updatedPatient);
    setPatient(updatedPatient);
    setIsGoalModalOpen(false);
    setNewGoal({ description: "", progress: 0 });
    toast.success("Meta adicionada com sucesso!");
  };

  const handleSave = async () => {
    try {
      if (sessionId) {
        await api.sessions.update(sessionId, {
          notes: evolutionNotes,
          painMap: { points: painPoints },
          homeCareExercises: selectedExerciseIds,
          clinicalTests: selectedTestIds,
        });
      } else {
        await api.sessions.create({
          patientId,
          date: new Date().toISOString(),
          notes: evolutionNotes,
          painMap: { points: painPoints },
          homeCareExercises: selectedExerciseIds,
          clinicalTests: selectedTestIds,
        });
      }
      toast.success("Sessão salva com sucesso!", {
        description: `Evolução registrada. ${painPoints.length} pontos de dor. ${selectedExerciseIds.length} exercícios. ${selectedTestIds.length} testes.`,
      });
      router.back();
    } catch (_error) {
      toast.error("Erro ao salvar sessão.");
    }
  };

  const handleGenerateEvolution = async () => {
    setIsGeneratingEvolution(true);
    try {
      const response = await generateClinicalEvolution(evolutionNotes, painPoints);
      if (response.error) {
        toast.error(response.error);
      } else if (response.text) {
        setEvolutionNotes(response.text);
        toast.success("Evolução gerada com sucesso!");
      }
    } catch (_error) {
      toast.error("Erro ao gerar evolução com IA.");
    } finally {
      setIsGeneratingEvolution(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(",")[1];
          setIsTranscribing(true);
          try {
            const response: any = await transcribeAudio(base64Audio);
            if (response.error) {
              toast.error(response.error);
            } else if (response.text) {
              setEvolutionNotes((prev) => prev + (prev ? "\n" : "") + response.text);
              toast.success("Áudio transcrito!");
            }
          } catch (_err) {
            toast.error("Erro na transcrição.");
          } finally {
            setIsTranscribing(false);
          }
        };

        // Stop all tracks to release microphone
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (_err) {
      toast.error("Não foi possível acessar o microfone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSendWhatsApp = async () => {
    if (selectedExerciseIds.length === 0) {
      toast.error("Selecione exercícios primeiro.");
      return;
    }

    const patientName = patient?.name || "Paciente";
    const phone = patient?.phone || "";
    const exerciseCount = selectedExerciseIds.length;
    const prescriptionUrl = `https://fisioflow.app/p/${patientId}/exercises`;

    if (whatsapp.isAvailable()) {
      setIsSendingWhatsApp(true);
      try {
        await whatsapp.sendPrescription({
          phone,
          patientName,
          exerciseCount,
          prescriptionUrl,
        });
        toast.success("Prescrição enviada via WhatsApp!");
      } catch (_error) {
        toast.error("Erro ao enviar via API. Abrindo manual...");
        // Fallback manual
        const msg = `Olá ${patientName.split(" ")[0]}! Aqui estão seus exercícios para fazer em casa: ${prescriptionUrl}`;
        window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`, "_blank");
      } finally {
        setIsSendingWhatsApp(false);
      }
    } else {
      // Manual fallback
      const msg = `Olá ${patientName.split(" ")[0]}! Aqui estão seus exercícios para fazer em casa: ${prescriptionUrl}`;
      window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`, "_blank");
      toast.success("WhatsApp manual aberto.");
    }
  };

  const toggleArrayItem = (field: "agravantes" | "aliviantes", item: string) => {
    if (!selectedPoint) return;
    const current = selectedPoint[field] || [];
    const updated = current.includes(item) ? current.filter((i) => i !== item) : [...current, item];
    updateSelectedPoint({ [field]: updated });
  };

  const getIntensityColor = (val: number) => {
    if (val <= 3) return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (val <= 7) return "text-amber-700 bg-amber-50 border-amber-200";
    return "text-red-700 bg-red-50 border-red-200";
  };

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Carregando interface...
      </div>
    );

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen flex flex-col">
      {/* HEADER - Sticky */}
      <header className="border-b border-slate-200 bg-white flex flex-col md:flex-row items-start md:items-center justify-between px-4 md:px-6 py-3 md:py-0 md:h-16 shrink-0 gap-3 md:gap-0 sticky top-0 md:top-[73px] z-40 shadow-sm">
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
                <ActivityIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-slate-900 font-bold text-sm tracking-tight leading-none">
                  Registro de Sessão
                </h1>
                <p className="text-[10px] text-slate-500 mt-0.5 uppercase tracking-wider">
                  {patient?.name}
                </p>
              </div>
            </div>
          </div>
          <div className="md:hidden">
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircleIcon className="w-3.5 h-3.5" /> Salvar
            </button>
          </div>
        </div>

        {/* View Switcher */}
        <div className="w-full md:w-auto bg-slate-100 p-1 rounded-lg border border-slate-200 flex overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab("notes")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "notes" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <FileTextIcon className="w-3 h-3" /> Evolução
          </button>
          <button
            onClick={() => setActiveTab("map")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "map" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <TargetIcon className="w-3 h-3" /> Mapa de Dor
          </button>
          <button
            onClick={() => setActiveTab("tests")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "tests" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <ClipboardListIcon className="w-3 h-3" /> Testes Clínicos
          </button>
          <button
            onClick={() => setActiveTab("homecare")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "homecare" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <DumbbellIcon className="w-3 h-3" /> Home Care
          </button>
          <button
            onClick={() => setActiveTab("metrics")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "metrics" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <ActivityIcon className="w-3 h-3" /> Métricas
          </button>
          <button
            onClick={() => setActiveTab("attachments")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "attachments" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <CameraIcon className="w-3 h-3" /> Anexos
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${activeTab === "history" ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <ClockIcon className="w-3 h-3" /> Histórico
          </button>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 transition-all flex items-center gap-2 shadow-sm"
          >
            <CheckCircleIcon className="w-3.5 h-3.5" /> Salvar Sessão
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex flex-1 relative">
        {/* VIEW 0: NOTES */}
        {activeTab === "notes" && (
          <section className="flex-1 flex flex-col bg-slate-50 p-6">
            <div className="max-w-6xl w-full mx-auto space-y-6">
              {/* PATIENT CONTEXT SECTION */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Retorno Médico */}
                    <div
                      className={`bg-blue-50/30 border border-blue-100 rounded-xl p-4 flex flex-col ${patient?.medicalReturns && patient.medicalReturns.length > 0 ? "" : "justify-center"}`}
                    >
                      <div
                        className={`flex items-center justify-between ${patient?.medicalReturns && patient.medicalReturns.length > 0 ? "mb-4" : ""}`}
                      >
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                          <StethoscopeIcon className="w-4 h-4 text-blue-600" />
                          Retorno Médico
                        </h3>
                        <div className="flex items-center gap-2">
                          {patient?.medicalReturns && patient.medicalReturns.length > 0 && (
                            <button className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-1">
                              <FileTextIcon className="w-3 h-3" /> Relatório
                            </button>
                          )}
                          <button
                            onClick={() => setIsMedicalReturnModalOpen(true)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {patient?.medicalReturns && patient.medicalReturns.length > 0 && (
                        <div className="flex-1 flex flex-col">
                          <ul className="space-y-2">
                            {patient.medicalReturns.map((ret: any) => (
                              <li
                                key={ret.id}
                                className="bg-white p-2 rounded border border-slate-200 text-xs"
                              >
                                <span className="font-bold text-slate-700">{ret.date}</span>:{" "}
                                <span className="text-slate-600">{ret.notes}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Cirurgias */}
                    <div
                      className={`bg-blue-50/30 border border-blue-100 rounded-xl p-4 flex flex-col ${patient?.surgeries && patient.surgeries.length > 0 ? "" : "justify-center"}`}
                    >
                      <div
                        className={`flex items-center justify-between ${patient?.surgeries && patient.surgeries.length > 0 ? "mb-4" : ""}`}
                      >
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                          <ScissorsIcon className="w-4 h-4 text-blue-600" />
                          Cirurgias
                        </h3>
                        <button
                          onClick={() => setIsSurgeryModalOpen(true)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <PlusIcon className="w-4 h-4" />
                        </button>
                      </div>
                      {patient?.surgeries && patient.surgeries.length > 0 && (
                        <div className="flex-1 flex flex-col">
                          <ul className="space-y-2">
                            {patient.surgeries.map((surg: any) => (
                              <li
                                key={surg.id}
                                className="bg-white p-2 rounded border border-slate-200 text-xs flex justify-between"
                              >
                                <span className="font-bold text-slate-700">{surg.name}</span>
                                <span className="text-slate-500">{surg.date}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Metas */}
                  <div
                    className={`bg-blue-50/30 border border-blue-100 rounded-xl p-4 flex flex-col ${patient?.goals && patient.goals.length > 0 ? "flex-1 min-h-[120px]" : "justify-center"}`}
                  >
                    <div
                      className={`flex items-center justify-between ${patient?.goals && patient.goals.length > 0 ? "mb-4" : ""}`}
                    >
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <TargetIcon className="w-4 h-4 text-blue-600" />
                        Metas
                      </h3>
                      <button
                        onClick={() => setIsGoalModalOpen(true)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>
                    </div>
                    {patient?.goals && patient.goals.length > 0 && (
                      <div className="flex-1 flex flex-col">
                        <ul className="space-y-2">
                          {patient.goals.map((goal: any) => (
                            <li
                              key={goal.id}
                              className="bg-white p-3 rounded border border-slate-200 text-xs flex flex-col gap-2"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-700">{goal.description}</span>
                                <span className="text-slate-500 font-medium">{goal.progress}%</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-1.5">
                                <div
                                  className="bg-emerald-500 h-1.5 rounded-full"
                                  style={{ width: `${goal.progress}%` }}
                                ></div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Resumo da Evolução */}
                <div className="lg:col-span-1 bg-blue-50/30 border border-blue-100 rounded-xl p-4 flex flex-col">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <BarChartIcon className="w-4 h-4 text-blue-600" />
                    Resumo da Evolução
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2 flex-1">
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <FileTextIcon className="w-3 h-3 text-blue-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Evoluções
                        </span>
                      </div>
                      <span className="text-lg font-black text-blue-600">0</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <TargetIcon className="w-3 h-3 text-emerald-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Metas
                        </span>
                      </div>
                      <span className="text-lg font-black text-emerald-600">0/0</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <TrendingUpIcon className="w-3 h-3 text-purple-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Progresso
                        </span>
                      </div>
                      <span className="text-lg font-black text-purple-600">0%</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <ActivityIcon className="w-3 h-3 text-orange-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Patologias
                        </span>
                      </div>
                      <span className="text-lg font-black text-orange-600">0</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <BarChartIcon className="w-3 h-3 text-cyan-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Medições
                        </span>
                      </div>
                      <span className="text-lg font-black text-cyan-600">0</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-col justify-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <CheckCircleIcon className="w-3 h-3 text-emerald-500" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">
                          Sucesso
                        </span>
                      </div>
                      <span className="text-lg font-black text-emerald-600">0%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* EVOLUÇÃO CLÍNICA (Rich Text Editor) */}
              <div className="flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                <div className="p-4 border-b border-slate-200 bg-slate-50 shrink-0 flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <FileTextIcon className="w-5 h-5 text-primary" />
                      Evolução Clínica
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Descreva os procedimentos, condutas e observações desta sessão.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isTranscribing}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
                        isRecording
                          ? "bg-red-500 text-white animate-pulse"
                          : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                      } ${isTranscribing ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {isTranscribing ? (
                        <RefreshCwIcon className="w-4 h-4 animate-spin" />
                      ) : isRecording ? (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                          Parar Gravação
                        </div>
                      ) : (
                        <>
                          <MicIcon className="w-4 h-4 text-primary" />
                          Gravar Voz
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleGenerateEvolution}
                      disabled={isGeneratingEvolution || isRecording}
                      className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50"
                    >
                      {isGeneratingEvolution ? (
                        <RefreshCwIcon className="w-4 h-4 animate-spin" />
                      ) : (
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                      )}
                      Gerar com IA
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden flex flex-col">
                  <RichTextEditor
                    value={evolutionNotes}
                    onChange={setEvolutionNotes}
                    placeholder="Comece a digitar a evolução do paciente aqui..."
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 1: PAIN MAP */}
        {activeTab === "map" && (
          <>
            {/* CENTER: 3D MAP */}
            <section className="flex-1 relative bg-slate-100 flex flex-col overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

              <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-white p-1 rounded-lg border border-slate-200 flex text-xs font-medium shadow-sm">
                <button
                  onClick={() => setRotation(0)}
                  className={`px-4 py-1.5 rounded transition-all ${rotation === 0 ? "bg-slate-100 text-primary border border-slate-200" : "text-slate-500"}`}
                >
                  Anterior
                </button>
                <button
                  onClick={() => setRotation(180)}
                  className={`px-4 py-1.5 rounded transition-all ${rotation === 180 ? "bg-slate-100 text-primary border border-slate-200" : "text-slate-500"}`}
                >
                  Posterior
                </button>
              </div>

              <div className="flex-1 relative z-10">
                <InteractivePainMap
                  initialPoints={painPoints}
                  onChange={setPainPoints}
                  rotation={rotation}
                  zoom={zoom}
                  selectedPointId={selectedPointId}
                  onPointSelect={(p) => setSelectedPointId(p ? p.id : null)}
                />
              </div>

              <div className="absolute bottom-8 left-8 z-20 flex flex-col gap-4">
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur border border-slate-200 p-2 rounded-xl shadow-sm">
                  <button
                    onClick={() => setRotation((r) => r - 45)}
                    className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-lg"
                  >
                    <RefreshCwIcon className="w-5 h-5 -scale-x-100" />
                  </button>
                  <span className="text-[10px] font-mono text-slate-600 w-12 text-center">
                    {rotation}°
                  </span>
                  <button
                    onClick={() => setRotation((r) => r + 45)}
                    className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-lg"
                  >
                    <RefreshCwIcon className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex flex-col items-center gap-2 bg-white/80 backdrop-blur border border-slate-200 p-2 rounded-xl shadow-sm">
                  <button
                    onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                  >
                    <ZoomInIcon className="w-5 h-5" />
                  </button>
                  <div className="w-8 h-px bg-slate-200"></div>
                  <button
                    onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                  >
                    <ZoomOutIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </section>

            {/* RIGHT PANEL: DETAILS */}
            <aside className="w-full md:w-[400px] bg-white border-l border-slate-200 flex flex-col z-30 shadow-xl">
              {selectedPoint ? (
                <div className="flex flex-col h-full animate-in slide-in-from-right-4">
                  <div className="p-6 border-b border-slate-200 flex justify-between items-start shrink-0 bg-slate-50">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(14,165,233,0.5)]"></span>
                        {selectedPoint.muscleGroup || "Região Selecionada"}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 font-mono uppercase">
                        COORD: {selectedPoint.x.toFixed(0)}, {selectedPoint.y.toFixed(0)}
                      </p>
                    </div>
                    <button
                      onClick={() => deletePoint(selectedPoint.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    {/* Gradient Slider */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Intensidade (EVA)
                        </label>
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded border ${getIntensityColor(selectedPoint.intensity)}`}
                        >
                          {selectedPoint.intensity}
                        </span>
                      </div>
                      <div className="relative h-10 flex items-center select-none group">
                        <div className="w-full h-2 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 relative"></div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={selectedPoint.intensity}
                          onChange={(e) =>
                            updateSelectedPoint({ intensity: parseInt(e.target.value, 10) })
                          }
                          className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
                        />
                        <div
                          className="absolute h-6 w-6 bg-white border-4 border-slate-900 rounded-full shadow-md pointer-events-none transition-all group-hover:scale-110"
                          style={{
                            left: `${selectedPoint.intensity * 10}%`,
                            transform: "translateX(-50%)",
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Chips */}
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">
                        Qualidade da Dor
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {PAIN_QUALITIES.map((q) => (
                          <button
                            key={q}
                            onClick={() => updateSelectedPoint({ type: q })}
                            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${selectedPoint.type === q ? "border-primary bg-primary/10 text-primary shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Checkboxes */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-slate-500 text-xs font-semibold uppercase">
                          Agravantes
                        </div>
                        <div className="space-y-2">
                          {AGGRAVATING.slice(0, 4).map((item) => (
                            <label
                              key={item}
                              className="flex items-center gap-3 cursor-pointer group"
                            >
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedPoint.agravantes?.includes(item) ? "bg-primary border-primary" : "border-slate-300 bg-white"}`}
                              >
                                {selectedPoint.agravantes?.includes(item) && (
                                  <CheckCircleIcon className="w-3 h-3 text-white" />
                                )}
                              </div>
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedPoint.agravantes?.includes(item)}
                                onChange={() => toggleArrayItem("agravantes", item)}
                              />
                              <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">
                                {item}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-slate-500 text-xs font-semibold uppercase">
                          Aliviantes
                        </div>
                        <div className="space-y-2">
                          {ALLEVIATING.slice(0, 4).map((item) => (
                            <label
                              key={item}
                              className="flex items-center gap-3 cursor-pointer group"
                            >
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedPoint.aliviantes?.includes(item) ? "bg-emerald-500 border-emerald-500" : "border-slate-300 bg-white"}`}
                              >
                                {selectedPoint.aliviantes?.includes(item) && (
                                  <CheckCircleIcon className="w-3 h-3 text-white" />
                                )}
                              </div>
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedPoint.aliviantes?.includes(item)}
                                onChange={() => toggleArrayItem("aliviantes", item)}
                              />
                              <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">
                                {item}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                        Notas Clínicas
                      </label>
                      <textarea
                        className="w-full h-24 bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-700 resize-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors shadow-sm"
                        placeholder="Observações..."
                        value={selectedPoint.notes || ""}
                        onChange={(e) => updateSelectedPoint({ notes: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center animate-in fade-in bg-slate-50">
                  <div className="w-24 h-24 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                    <TargetIcon className="w-10 h-10 opacity-20 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Nenhum ponto selecionado</p>
                  <p className="text-xs mt-2 max-w-[200px] text-slate-400">
                    Clique no esqueleto 3D para adicionar ou editar.
                  </p>
                </div>
              )}
            </aside>
          </>
        )}

        {/* VIEW 2: HOME CARE */}
        {activeTab === "homecare" && (
          <div className="flex-1 bg-slate-100 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm shrink-0">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <DumbbellIcon className="w-5 h-5 text-primary" />
                  Prescrição de Exercícios Domiciliares
                </h2>
                <p className="text-xs text-slate-500">
                  Selecione exercícios da biblioteca para enviar ao paciente.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 uppercase">Selecionados:</span>
                  <span className="text-sm font-bold text-primary bg-white px-2 rounded-md shadow-sm">
                    {selectedExerciseIds.length}
                  </span>
                </div>
                <button
                  onClick={handleSendWhatsApp}
                  disabled={isSendingWhatsApp}
                  className="bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-600 flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSendingWhatsApp ? (
                    <RefreshCwIcon className="w-3 h-3 animate-spin" />
                  ) : (
                    <MessageCircleIcon className="w-4 h-4" />
                  )}
                  {isSendingWhatsApp ? "Enviando..." : "Enviar por WhatsApp"}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <ExercisesLibrary
                selectionMode={true}
                onSelectionChange={(ids) => setSelectedExerciseIds(ids)}
              />
            </div>
          </div>
        )}

        {/* VIEW 3: CLINICAL TESTS */}
        {activeTab === "tests" && (
          <div className="flex-1 bg-slate-100 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm shrink-0">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <ClipboardListIcon className="w-5 h-5 text-primary" />
                  Testes Clínicos Realizados
                </h2>
                <p className="text-xs text-slate-500">
                  Selecione os testes clínicos aplicados nesta sessão.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 uppercase">Selecionados:</span>
                  <span className="text-sm font-bold text-primary bg-white px-2 rounded-md shadow-sm">
                    {selectedTestIds.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <ClinicalTestsLibrary
                tests={MOCK_TESTS}
                selectionMode={true}
                onSelectionChange={(ids) => setSelectedTestIds(ids)}
              />
            </div>
          </div>
        )}

        {/* VIEW 4: METRICS */}
        {activeTab === "metrics" && (
          <section className="flex-1 flex flex-col bg-slate-50 p-6">
            <div className="max-w-4xl w-full mx-auto space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
                  <ActivityIcon className="w-5 h-5 text-primary" />
                  Sinais Vitais
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Pressão Arterial (mmHg)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 120/80"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Frequência Cardíaca (bpm)
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 75"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Saturação O2 (%)
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 98"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
                  <TargetIcon className="w-5 h-5 text-primary" />
                  Goniometria (Amplitude de Movimento)
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                        Articulação / Movimento
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Flexão de Joelho Dir."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                        Graus (°)
                      </label>
                      <input
                        type="number"
                        placeholder="Ex: 110"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      />
                    </div>
                    <div>
                      <button className="w-full py-3 bg-slate-100 text-slate-600 font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                        <PlusIcon className="w-4 h-4" /> Adicionar Medida
                      </button>
                    </div>
                  </div>
                  {/* Lista de medidas adicionadas (mock) */}
                  <div className="mt-4 border border-slate-100 rounded-lg overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2 flex justify-between items-center border-b border-slate-100">
                      <span className="text-sm font-medium text-slate-700">
                        Flexão de Ombro Esq.
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-primary">160°</span>
                        <button className="text-slate-400 hover:text-red-500">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-white px-4 py-2 flex justify-between items-center border-b border-slate-100">
                      <span className="text-sm font-medium text-slate-700">
                        Abdução de Ombro Esq.
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-primary">170°</span>
                        <button className="text-slate-400 hover:text-red-500">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
                  <DumbbellIcon className="w-5 h-5 text-primary" />
                  Força Muscular (Grau 0-5)
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                        Músculo / Grupo
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Quadríceps Dir."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                        Grau (0 a 5)
                      </label>
                      <select className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none appearance-none">
                        <option value="">Selecione...</option>
                        <option value="0">0 - Nenhuma contração</option>
                        <option value="1">1 - Contração visível/palpável</option>
                        <option value="2">2 - Movimento sem gravidade</option>
                        <option value="3">3 - Movimento contra gravidade</option>
                        <option value="4">4 - Movimento com resistência</option>
                        <option value="5">5 - Força normal</option>
                      </select>
                    </div>
                    <div>
                      <button className="w-full py-3 bg-slate-100 text-slate-600 font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                        <PlusIcon className="w-4 h-4" /> Adicionar Medida
                      </button>
                    </div>
                  </div>
                  {/* Lista de medidas adicionadas (mock) */}
                  <div className="mt-4 border border-slate-100 rounded-lg overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2 flex justify-between items-center border-b border-slate-100">
                      <span className="text-sm font-medium text-slate-700">
                        Manguito Rotador Dir.
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-primary">Grau 4</span>
                        <button className="text-slate-400 hover:text-red-500">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 5: ATTACHMENTS */}
        {activeTab === "attachments" && (
          <section className="flex-1 flex flex-col bg-slate-50 p-6">
            <div className="max-w-4xl w-full mx-auto space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-2">
                  <CameraIcon className="w-5 h-5 text-primary" />
                  Fotos e Exames
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Anexe fotos da postura, feridas, ou resultados de exames relevantes para esta
                  sessão.
                </p>

                {/* Upload Area */}
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
                  <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <UploadCloudIcon className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">
                    Clique para fazer upload ou arraste os arquivos
                  </p>
                  <p className="text-xs text-slate-500 mt-1">PNG, JPG, PDF (Máx. 10MB)</p>
                </div>

                {/* Uploaded Files Mock */}
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-700 hover:text-primary">
                        <ZoomInIcon className="w-4 h-4" />
                      </button>
                      <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-700 hover:text-red-500">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-xs font-bold text-slate-400">Raio-X.jpg</span>
                  </div>
                  <div className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-700 hover:text-primary">
                        <ZoomInIcon className="w-4 h-4" />
                      </button>
                      <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-700 hover:text-red-500">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-xs font-bold text-slate-400">Postura_Ant.jpg</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
        {/* VIEW 6: HISTORY */}
        {activeTab === "history" && (
          <section className="flex-1 flex flex-col bg-slate-50 p-6">
            <div className="max-w-4xl w-full mx-auto space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-2">
                  <ClockIcon className="w-5 h-5 text-primary" />
                  Histórico de Sessões
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Visualize, edite ou duplique as evoluções anteriores deste paciente.
                </p>

                {sessionsHistory.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-sm">
                    Nenhuma sessão registrada para este paciente.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessionsHistory
                      .slice(
                        (historyPage - 1) * HISTORY_ITEMS_PER_PAGE,
                        historyPage * HISTORY_ITEMS_PER_PAGE
                      )
                      .map((session: any) => (
                        <div
                          key={session.id}
                          className="border border-slate-200 rounded-xl p-4 hover:border-primary/30 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="font-bold text-slate-800">
                                {new Date(session.date).toLocaleDateString("pt-BR")}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {session.painMap?.points?.length || 0} pontos de dor •{" "}
                                {session.homeCareExercises?.length ||
                                  session.exercises?.length ||
                                  0}{" "}
                                exercícios
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  // Duplicar: preenche os campos atuais com os dados da sessão antiga
                                  if (session.notes) setEvolutionNotes(session.notes);
                                  if (session.painMap?.points)
                                    setPainPoints(session.painMap.points);
                                  if (session.homeCareExercises)
                                    setSelectedExerciseIds(session.homeCareExercises);
                                  else if (session.exercises)
                                    setSelectedExerciseIds(session.exercises);
                                  if (session.clinicalTests)
                                    setSelectedTestIds(session.clinicalTests);
                                  setActiveTab("notes");
                                  toast.success(
                                    "Sessão duplicada! Você pode editá-la e salvar como uma nova sessão."
                                  );
                                }}
                                className="px-3 py-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                              >
                                Duplicar
                              </button>
                              <button
                                onClick={() => {
                                  router.push(
                                    `/patients/${patientId}/evolution?sessionId=${session.id}`
                                  );
                                }}
                                className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                              >
                                Editar
                              </button>
                            </div>
                          </div>
                          <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700 whitespace-pre-wrap">
                            {session.notes || (
                              <span className="text-slate-400 italic">Sem anotações textuais.</span>
                            )}
                          </div>
                        </div>
                      ))}

                    {/* Pagination */}
                    {sessionsHistory.length > HISTORY_ITEMS_PER_PAGE && (
                      <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                        <button
                          disabled={historyPage === 1}
                          onClick={() => setHistoryPage((p) => p - 1)}
                          className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-50"
                        >
                          Anterior
                        </button>
                        <span className="text-xs text-slate-500 font-medium">
                          Página {historyPage} de{" "}
                          {Math.ceil(sessionsHistory.length / HISTORY_ITEMS_PER_PAGE)}
                        </span>
                        <button
                          disabled={
                            historyPage >=
                            Math.ceil(sessionsHistory.length / HISTORY_ITEMS_PER_PAGE)
                          }
                          onClick={() => setHistoryPage((p) => p + 1)}
                          className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-50"
                        >
                          Próxima
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Modals */}
      {isMedicalReturnModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <StethoscopeIcon className="w-5 h-5 text-primary" />
                Adicionar Retorno Médico
              </h3>
              <button
                onClick={() => setIsMedicalReturnModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <PlusIcon className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Data
                </label>
                <input
                  type="date"
                  value={newMedicalReturn.date}
                  onChange={(e) =>
                    setNewMedicalReturn({ ...newMedicalReturn, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Observações
                </label>
                <textarea
                  value={newMedicalReturn.notes}
                  onChange={(e) =>
                    setNewMedicalReturn({ ...newMedicalReturn, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[100px]"
                  placeholder="Detalhes do retorno..."
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={() => setIsMedicalReturnModalOpen(false)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveMedicalReturn}
                className="px-4 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {isSurgeryModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <ScissorsIcon className="w-5 h-5 text-primary" />
                Adicionar Cirurgia
              </h3>
              <button
                onClick={() => setIsSurgeryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <PlusIcon className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome da Cirurgia
                </label>
                <input
                  type="text"
                  value={newSurgery.name}
                  onChange={(e) => setNewSurgery({ ...newSurgery, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder="Ex: Artroscopia do Joelho"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Data
                </label>
                <input
                  type="date"
                  value={newSurgery.date}
                  onChange={(e) => setNewSurgery({ ...newSurgery, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={() => setIsSurgeryModalOpen(false)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveSurgery}
                className="px-4 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {isGoalModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <TargetIcon className="w-5 h-5 text-primary" />
                Adicionar Meta
              </h3>
              <button
                onClick={() => setIsGoalModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <PlusIcon className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Descrição da Meta
                </label>
                <input
                  type="text"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder="Ex: Dobrar o joelho 90 graus"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Progresso Inicial (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newGoal.progress}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, progress: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={() => setIsGoalModalOpen(false)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveGoal}
                className="px-4 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
