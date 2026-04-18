"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { voiceEvolutionFlow } from "../services/aiService";
import { api } from "../services/api";
import type { SpeechRecognition, SpeechRecognitionEvent } from "../types";
import { CheckCircleIcon, CopyIcon, LoaderIcon, MicIcon, SparklesIcon, XIcon } from "./Icons";
import InteractivePainMap, { type PainPoint } from "./InteractivePainMap";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// Zod Schema Definition
const soapSchema = z.object({
  subjective: z.string().min(1, "Descreva as queixas do paciente"),
  objective: z.string().min(1, "Descreva a avaliação objetiva"),
  eva: z.number().min(0).max(10, "A escala EVA deve ser entre 0 e 10"),
  assessment: z.string().min(1, "Informe o diagnóstico/análise"),
  plan: z.string().min(1, "Defina o plano de tratamento"),
});

type SoapFormData = z.infer<typeof soapSchema>;

interface SoapEvolutionFormProps {
  patient: {
    id: string;
    name: string;
    age: number;
    tags: string[];
    condition: string;
  };
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const SoapEvolutionForm: React.FC<SoapEvolutionFormProps> = ({ patient, onClose, onSubmit }) => {
  const [activeTab, setActiveTab] = useState<"soap" | "pain-map">("soap");
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);

  // Áudio Transcription State
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SoapFormData>({
    resolver: zodResolver(soapSchema),
    defaultValues: {
      eva: 0,
    },
  });

  const currentEva = watch("eva");

  // --- Voice Recording Logic ---
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition)
    ) {
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!recognitionRef.current) {
        recognitionRef.current = new SpeechRecognitionClass();
      }

      const recognition = recognitionRef.current;
      if (recognition) {
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "pt-BR";

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setTranscript((prev) => `${prev} ${finalTranscript}`);
          }
        };

        recognition.onerror = (_event: any) => {
          setIsRecording(false);
          toast.error("Erro na captura de voz. Verifique o microfone.");
        };

        recognition.onend = () => {
          if (isRecording) {
            try {
              recognition.start();
            } catch (_e) {}
          }
        };
      }
    }
  }, [isRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      if (transcript.trim().length > 10) {
        processAudioTranscript();
      }
    } else {
      setTranscript("");
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (_e) {
        alert("Erro ao iniciar gravação. Verifique permissões do microfone.");
      }
    }
  };

  const processAudioTranscript = async () => {
    if (!transcript) return;
    setIsProcessingAudio(true);

    try {
      const data = await voiceEvolutionFlow({
        transcript,
        patientName: patient.name,
        condition: patient.condition,
      });

      if (data) {
        if (data.subjective) setValue("subjective", data.subjective);
        if (data.objective) setValue("objective", data.objective);
        if (data.assessment) setValue("assessment", data.assessment);
        if (data.plan) setValue("plan", data.plan);
        toast.success("Evolução estruturada pela IA!");
      }
    } catch (_e) {
      toast.error("Erro ao estruturar evolução por voz. Tente novamente.");
    } finally {
      setIsProcessingAudio(false);
      setTranscript("");
    }
  };

  const handleReplicatePlan = async () => {
    try {
      const lastSession: any = await api.sessions.getLast(patient.id);
      if (lastSession?.plan) {
        setValue("plan", lastSession.plan);
      } else {
        const fallbackPlan =
          "Manutenção da conduta: Cinesioterapia (3x12) para quadríceps + TENS (20min, 100Hz) + Alongamento de isquiotibiais.";
        setValue("plan", fallbackPlan);
        if (!lastSession) alert("Nenhuma sessão anterior encontrada. Usando template padrão.");
      }
    } catch (_e) {
      alert("Erro ao buscar histórico.");
    }
  };

  const onFormSubmit = (data: SoapFormData) => {
    const fullSessionData = {
      ...data,
      painMap: {
        imageUrl: "generated-svg",
        bodyPart: "Full Body",
        points: painPoints,
      },
    };
    onSubmit(fullSessionData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-5xl max-h-[90vh] rounded-[32px] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200 border border-white/20 dark:border-white/10 shadow-2xl">
        {/* Header (Patient Info) - Fixed */}
        <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-b border-white/20 p-6 flex justify-between items-center shrink-0">
          <div className="flex gap-4 items-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-cyan-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20">
              {patient.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {patient.name}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  ({patient.age} anos)
                </span>
              </h2>
              <div className="flex gap-2 text-xs font-bold uppercase tracking-wider mt-1">
                <span className="text-primary">{patient.condition}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">{patient.tags.join(", ")}</span>
              </div>
            </div>
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("soap")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === "soap" ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}
            >
              REGISTRO SOAP
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pain-map")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === "pain-map" ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}
            >
              MAPA 3D
              {painPoints.length > 0 && (
                <span className="bg-primary text-white px-1.5 rounded-full text-[10px]">
                  {painPoints.length}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-red-500 transition-all p-2 rounded-xl ml-4"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-white/80 dark:bg-slate-950/80 custom-scrollbar">
          {/* TAB: SOAP FORM */}
          <div className={activeTab === "soap" ? "block relative" : "hidden"}>
            {isProcessingAudio && (
              <div className="absolute inset-0 z-10 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] flex flex-col items-center justify-center rounded-2xl animate-in fade-in duration-300">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl border border-indigo-100 dark:border-indigo-900/30 flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <SparklesIcon className="w-6 h-6 text-indigo-500 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-900 dark:text-white">IA FisioFlow Pro</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Estruturando dados em padrão SOAP...
                    </p>
                  </div>
                </div>
              </div>
            )}
            <form id="soap-form" onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
              {/* S - Subjetivo */}
              <div className="relative group">
                <div className="absolute -left-10 top-0 w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-bold text-lg">
                  S
                </div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Subjetivo (Queixas do Paciente)
                </label>
                <textarea
                  {...register("subjective")}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-y min-h-[100px] shadow-sm"
                  placeholder="Ex: Paciente relata dor 7/10 ao acordar, piora ao subir escadas..."
                ></textarea>
                {errors.subjective && (
                  <p className="text-red-500 text-xs mt-1">{errors.subjective.message}</p>
                )}
              </div>

              {/* O - Objetivo */}
              <div className="relative group">
                <div className="absolute -left-10 top-0 w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center font-bold text-lg">
                  O
                </div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Objetivo (Avaliação Física)
                </label>
                <textarea
                  {...register("objective")}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-y min-h-[100px] shadow-sm"
                  placeholder="Ex: Edema ++/4 em tornozelo D, ADM reduzida em 15 graus..."
                ></textarea>
                {errors.objective && (
                  <p className="text-red-500 text-xs mt-1">{errors.objective.message}</p>
                )}
              </div>

              {/* A - Avaliação */}
              <div className="relative group">
                <div className="absolute -left-10 top-0 w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center font-bold text-lg">
                  A
                </div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Avaliação (Diagnóstico Fisioterapêutico)
                </label>
                <textarea
                  {...register("assessment")}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-y min-h-[100px] shadow-sm"
                  placeholder="Ex: Evolução favorável, redução do quadro inflamatório..."
                ></textarea>
                {errors.assessment && (
                  <p className="text-red-500 text-xs mt-1">{errors.assessment.message}</p>
                )}
              </div>

              {/* P - Plano */}
              <div className="relative group">
                <div className="absolute -left-10 top-0 w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center font-bold text-lg">
                  P
                </div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    Plano (Conduta Realizada/Proposta)
                  </label>
                  <button
                    type="button"
                    onClick={handleReplicatePlan}
                    className="text-xs text-primary hover:text-blue-700 flex items-center gap-1 font-semibold bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <CopyIcon className="w-3 h-3" /> Repetir Última Sessão
                  </button>
                </div>
                <textarea
                  {...register("plan")}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-y min-h-[100px] shadow-sm"
                  placeholder="Ex: TENS 20min, Cinesioterapia 3x10..."
                ></textarea>
                {errors.plan && <p className="text-red-500 text-xs mt-1">{errors.plan.message}</p>}
              </div>

              {/* EVA Scale */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 flex justify-between">
                  <span>Escala Visual Analógica (EVA)</span>
                  <span
                    className={`font-black text-lg ${currentEva > 7 ? "text-red-500" : currentEva > 3 ? "text-amber-500" : "text-emerald-500"}`}
                  >
                    {currentEva}/10
                  </span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  {...register("eva", { valueAsNumber: true })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
                  <span>0 (Sem Dor)</span>
                  <span>5 (Moderada)</span>
                  <span>10 (Máxima)</span>
                </div>
              </div>
            </form>
          </div>

          {/* TAB: PAIN MAP */}
          <div className={activeTab === "pain-map" ? "block h-full" : "hidden"}>
            <InteractivePainMap points={painPoints} onChange={setPainPoints} />
          </div>
        </div>

        {/* Footer (Actions) - Fixed */}
        <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-t border-white/20 p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleRecording}
              disabled={isProcessingAudio}
              className={`px-4 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${
                isRecording
                  ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30"
                  : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
              }`}
            >
              {isProcessingAudio ? (
                <>
                  <LoaderIcon className="w-5 h-5 animate-spin" /> Processando Áudio...
                </>
              ) : isRecording ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-white"></div> Gravando (Clique p/ Parar)
                </>
              ) : (
                <>
                  <MicIcon className="w-5 h-5" /> Gravar Evolução (Voz)
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="soap-form"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-primary to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircleIcon className="w-5 h-5" />
              {isSubmitting ? "Salvando..." : "Assinar e Salvar Evolução"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoapEvolutionForm;
