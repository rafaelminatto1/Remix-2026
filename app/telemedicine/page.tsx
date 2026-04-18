"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CalendarIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  LinkIcon,
  VideoIcon,
} from "../../components/Icons";
import VideoRoom from "../../components/VideoRoom";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../services/api";
import { meet } from "../../services/meet";
import type { Appointment } from "../../types";

export default function TelemedicinePage() {
  const [activeCall, setActiveCall] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingLink, setGeneratingLink] = useState<string | null>(null);
  const { profile } = useAuth();

  useEffect(() => {
    if (!profile?.clinicId) return;
    api.appointments
      .list(profile.clinicId)
      .then((all) => {
        const telemedicine = all
          .filter((a) => a.type === "telemedicina" && a.status !== "cancelled")
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
        setAppointments(telemedicine);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [profile?.clinicId]);

  const handleGenerateLink = async (appt: Appointment) => {
    setGeneratingLink(appt.id);
    try {
      const { url, provider } = await meet.createTeleconsultLink(appt.id, false);
      await api.appointments.update(appt.id, { meetLink: url });
      setAppointments((prev) => prev.map((a) => (a.id === appt.id ? { ...a, meetLink: url } : a)));
      toast.success(`Link ${provider === "jitsi" ? "Jitsi" : "Google Meet"} gerado!`);
    } catch {
      toast.error("Erro ao gerar link");
    } finally {
      setGeneratingLink(null);
    }
  };

  const isToday = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  };

  const isUpcoming = (dateStr: string) => new Date(dateStr) >= new Date();

  if (activeCall) {
    return <VideoRoom patientName={activeCall} onEndCall={() => setActiveCall(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <VideoIcon className="w-7 h-7 text-primary" />
            Telemedicina
          </h2>
          <p className="text-slate-500 mt-1">Sala de espera virtual e atendimentos remotos.</p>
        </div>
        <button
          onClick={() => setActiveCall("Paciente")}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-sky-600 transition-all shadow-lg hover:shadow-primary/30 flex items-center gap-2"
        >
          <VideoIcon className="w-5 h-5" />
          Iniciar Atendimento Agora
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[500px]">
        {/* Próximas Consultas */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-slate-400" />
            Próximas Sessões Online
          </h3>

          {loading ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Carregando...
            </div>
          ) : appointments.filter(isUpcoming).length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
              <VideoIcon className="w-10 h-10 opacity-20" />
              <p className="text-sm">Nenhuma teleconsulta agendada</p>
            </div>
          ) : (
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
              {appointments.filter(isUpcoming).map((appt) => {
                const today = isToday(appt.startTime);
                const time = new Date(appt.startTime).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const dateLabel = today
                  ? `Hoje, ${time}`
                  : `${new Date(appt.startTime).toLocaleDateString("pt-BR")}, ${time}`;
                const initials = ((appt as any).patientName || "P")
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .substring(0, 2)
                  .toUpperCase();

                return (
                  <div
                    key={appt.id}
                    className="flex items-center p-4 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-blue-50/30 transition-all gap-3"
                  >
                    <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">
                        {(appt as any).patientName}
                      </h4>
                      <p className="text-xs text-slate-500">{dateLabel}</p>
                      {(appt as any).meetLink && (
                        <a
                          href={(appt as any).meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary font-medium flex items-center gap-1 mt-0.5 hover:underline truncate"
                        >
                          <LinkIcon className="w-3 h-3 shrink-0" />
                          <span className="truncate">{(appt as any).meetLink}</span>
                        </a>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      {(appt as any).meetLink ? (
                        <>
                          <a
                            href={(appt as any).meetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-1"
                          >
                            <ExternalLinkIcon className="w-3 h-3" /> Abrir
                          </a>
                          <button
                            onClick={() => setActiveCall((appt as any).patientName)}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-primary rounded-lg hover:bg-sky-600 transition-colors flex items-center gap-1"
                          >
                            <VideoIcon className="w-3 h-3" /> Sala
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleGenerateLink(appt)}
                          disabled={generatingLink === appt.id}
                          className="px-3 py-1.5 text-xs font-bold text-primary bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                        >
                          {generatingLink === appt.id ? "..." : "Gerar Link"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Verificação de Sistema */}
        <div className="bg-slate-900 rounded-xl overflow-hidden relative flex flex-col items-center justify-center text-white border border-slate-800 min-h-[300px]">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10 pointer-events-none"></div>

          <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-white/10 flex items-center justify-center mb-6 relative overflow-hidden">
            <VideoIcon className="w-12 h-12 opacity-20" />
            <div className="absolute bottom-0 right-0 w-8 h-8 bg-green-500 rounded-full border-4 border-slate-900 flex items-center justify-center">
              <CheckCircleIcon className="w-4 h-4 text-white" />
            </div>
          </div>

          <h3 className="text-lg font-bold z-20">Verificação de Sistema</h3>
          <p className="text-slate-400 text-sm mb-6 z-20">Câmera e microfone prontos.</p>

          <div className="flex gap-4 z-20">
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  />
                </svg>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                Mic
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400">
                <VideoIcon className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                Cam
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
                  />
                </svg>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                Net
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
