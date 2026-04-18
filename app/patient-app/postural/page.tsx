"use client";

import { httpsCallable } from "firebase/functions";
import { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { toast } from "sonner";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  ClockIcon,
  SparklesIcon,
  XIcon,
} from "../../../components/Icons";
import { useRouter, useSearchParams } from "../../../hooks/useRouter";
import { functions } from "../../../lib/firebase";

// MediaPipe Pose
let _Pose: any = null;
if (typeof window !== "undefined") {
  _Pose = (window as any).Pose;
}

export default function RemotePosturalPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const patientId = searchParams?.get("patientId");

  const [step, setStep] = useState<"intro" | "capture" | "processing" | "done">("intro");
  const [activeView, setActiveView] = useState<"front" | "side" | "back">("front");
  const [previews, setPreviews] = useState({ front: "", side: "", back: "" });
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const [countDown, setCountDown] = useState<number | null>(null);

  const handleCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setPreviews((prev) => ({ ...prev, [activeView]: imageSrc }));
      setIsCameraOpen(false);

      // Auto-advance or finish
      if (activeView === "front") setActiveView("side");
      else if (activeView === "side") setActiveView("back");
      else setStep("intro");
    }
  }, [activeView]);

  useEffect(() => {
    if (countDown === 0) {
      handleCapture();
      setCountDown(null);
    }
    if (countDown !== null && countDown > 0) {
      const timer = setTimeout(() => setCountDown(countDown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countDown, handleCapture]);

  const handleStartAnalysis = async () => {
    if (!previews.front || !patientId) return;
    setStep("processing");

    try {
      // No app do paciente, apenas enviamos as fotos.
      // A IA do lado do servidor ou o Fisio fará o processamento pesado.
      const submitRemotePostural = httpsCallable(functions, "submitRemotePostural");
      await submitRemotePostural({
        patientId,
        images: previews,
      });

      toast.success("Avaliação enviada para seu fisioterapeuta!");
      setStep("done");
    } catch (_e) {
      toast.error("Erro ao enviar avaliação.");
      setStep("intro");
    }
  };

  if (!patientId) return <div className="p-8 text-center">Paciente não identificado.</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans pb-20 max-w-md mx-auto relative overflow-hidden">
      {/* Header */}
      <div className="p-6 flex items-center gap-4 border-b border-white/10">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-full">
          <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">Auto-Avaliação Postural</h1>
      </div>

      <div className="p-6 space-y-6">
        {step === "intro" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-indigo-600/20 border border-indigo-500/30 p-5 rounded-2xl">
              <h2 className="text-indigo-300 font-bold mb-2 flex items-center gap-2">
                <AlertCircleIcon className="w-5 h-5" /> Instruções
              </h2>
              <ul className="text-sm text-indigo-100/80 space-y-3">
                <li className="flex gap-2">
                  <span>1.</span> Apoie o celular em uma superfície estável na altura do seu peito.
                </li>
                <li className="flex gap-2">
                  <span>2.</span> Fique a 2-3 metros de distância para que seu corpo todo apareça.
                </li>
                <li className="flex gap-2">
                  <span>3.</span> Use roupas leves (ex: shorts e top) para melhor precisão da IA.
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {(["front", "side", "back"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    setActiveView(v);
                    setIsCameraOpen(true);
                  }}
                  className={`aspect-[3/4] rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-2 ${previews[v] ? "border-emerald-500 bg-emerald-500/10" : "border-white/20 bg-white/5"}`}
                >
                  {previews[v] ? (
                    <img src={previews[v]} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <>
                      <CameraIcon className="w-6 h-6 text-white/40" />
                      <span className="text-[10px] font-bold uppercase">
                        {v === "front" ? "Frente" : v === "side" ? "Lado" : "Costas"}
                      </span>
                    </>
                  )}
                </button>
              ))}
            </div>

            <button
              disabled={!previews.front || !previews.side || !previews.back}
              onClick={handleStartAnalysis}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-700 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <SparklesIcon className="w-5 h-5" />
              Enviar para Análise
            </button>
          </div>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <h2 className="text-xl font-bold">Enviando Dados...</h2>
            <p className="text-white/60 text-sm text-center">
              Nossa IA está preparando as imagens para seu fisioterapeuta.
            </p>
          </div>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center justify-center py-10 space-y-6 animate-in zoom-in-95">
            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckIcon className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-center">Tudo Pronto!</h2>
            <p className="text-white/60 text-sm text-center">
              As imagens foram enviadas. O Dr(a) analisará sua postura e comentará na próxima
              sessão.
            </p>
            <button
              onClick={() => router.push(`/patient-app?patientId=${patientId}`)}
              className="w-full py-4 bg-white text-slate-900 font-bold rounded-2xl"
            >
              Voltar ao Início
            </button>
          </div>
        )}
      </div>

      {/* Camera Overlay */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="absolute top-4 right-4 z-50">
            <button onClick={() => setIsCameraOpen(false)} className="p-3 bg-white/10 rounded-full">
              <XIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 relative flex items-center justify-center">
            {/* @ts-ignore */}
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover"
              videoConstraints={{ facingMode: "user" }}
            />

            {/* Guidelines */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-12">
              <div className="w-full h-full border-2 border-white/30 rounded-3xl relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-white/20 border-dashed"></div>
                <div className="absolute top-0 left-1/2 w-px h-full bg-white/20 border-dashed"></div>
              </div>
            </div>

            <div className="absolute top-10 left-0 w-full text-center">
              <span className="bg-indigo-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                Vista:{" "}
                {activeView === "front" ? "Frontal" : activeView === "side" ? "Lateral" : "Costas"}
              </span>
            </div>

            {countDown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <span className="text-9xl font-black animate-ping">{countDown}</span>
              </div>
            )}
          </div>

          <div className="h-32 bg-black flex items-center justify-center gap-8 pb-8">
            <button
              onClick={() => setCountDown(3)}
              className="p-4 bg-white/10 rounded-full flex flex-col items-center gap-1"
            >
              <ClockIcon className="w-6 h-6" />
              <span className="text-[10px] font-bold">3s</span>
            </button>

            <button
              onClick={() => handleCapture()}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-white rounded-full border-2 border-slate-900"></div>
            </button>

            <div className="w-16"></div>
          </div>
        </div>
      )}
    </div>
  );
}
