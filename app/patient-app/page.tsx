"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ActivityIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClockIcon,
  DumbbellIcon,
  MessageCircleIcon,
  PlayIcon,
  SparklesIcon,
  TrophyIcon,
  UsersIcon,
  VideoIcon,
} from "../../components/Icons";
import { useRouter, useSearchParams } from "../../hooks/useRouter";
import { db, functions } from "../../lib/firebase";

interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  points: number;
}

const PatientBottomNav = ({ tab, setTab }: { tab: string; setTab: (t: string) => void }) => {
  const navItems = [
    { id: "home", label: "Início", icon: UsersIcon },
    { id: "workouts", label: "Treinos", icon: DumbbellIcon },
    { id: "progress", label: "Progresso", icon: TrophyIcon },
    { id: "chat", label: "Chat", icon: MessageCircleIcon },
  ];

  return (
    <div className="fixed bottom-0 w-full bg-white border-t border-slate-100 pb-safe px-6 py-2 flex justify-between items-center z-40 h-16 max-w-md mx-auto left-0 right-0 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setTab(item.id)}
          className={`flex flex-col items-center gap-1 transition-colors ${tab === item.id ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          <item.icon className={`w-6 h-6 ${tab === item.id ? "fill-current opacity-20" : ""}`} />
          <span
            className={`text-[10px] font-bold ${tab === item.id ? "text-indigo-600" : "text-slate-400"}`}
          >
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default function PatientAppPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const patientId = searchParams?.get("patientId") || null;

  const [activeTab, setActiveTab] = useState("home");
  const [painLevel, setPainLevel] = useState(3);
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<any>(null);
  const [nextAppointment, setNextAppointment] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [gamification, setGamification] = useState<any>(null);
  const [streak, _setStreak] = useState(3); // Mock streak para demo

  const badges = [
    { id: "1", name: "Primeiro Passo", icon: "🌱", description: "Completou a primeira sessão" },
    { id: "2", name: "Foco Total", icon: "🎯", description: "7 dias seguidos" },
    { id: "3", name: "Guerreiro", icon: "⚔️", description: "Reduziu a dor" },
  ];

  const toggleTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task || task.completed) return;

    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: true } : t)));

    if (patientId) {
      const newPoints = (gamification?.points || 0) + task.points;
      const newLevel = Math.floor(newPoints / 1000) + 1;
      setGamification((prev: any) => ({ ...(prev || {}), points: newPoints, level: newLevel }));
      toast.success(`+${task.points} pontos ganhos!`, {
        icon: "🔥",
      });
    }
  };

  useEffect(() => {
    if (!patientId) {
      setLoading(false);
      return;
    }
    loadPatientData();
  }, [patientId, loadPatientData]);

  async function loadPatientData() {
    setLoading(true);
    try {
      const getPatientPortalData = httpsCallable(functions, "getPatientPortalData");
      const result = await getPatientPortalData({ patientId });
      const data = result.data as any;
      const allExercises: any[] = data.exercises || [];

      setPatient(data.patient || null);
      setNextAppointment(data.appointments?.[0] || null);
      setExercises(allExercises);
      setSessions(data.sessions || []);
      setGamification(data.gamification || null);

      // Daily tasks from exercises
      if (allExercises.length > 0) {
        const dailyTasks: DailyTask[] = allExercises.slice(0, 5).map((ex: any, i: number) => ({
          id: `ex-${i}`,
          title: ex.name || `Exercício ${i + 1}`,
          completed: false,
          points: ex.sets ? ex.sets * 10 : 20,
        }));
        setTasks(dailyTasks);
      }
    } catch (_e) {
    } finally {
      setLoading(false);
    }
  }

  const _completedPoints = tasks.filter((t) => t.completed).reduce((acc, t) => acc + t.points, 0);
  const currentPoints = gamification?.points || 0;
  const currentLevel = gamification?.level || 1;
  const progressToNextLevel = (currentPoints % 1000) / 10;
  const patientName = patient?.name || "Paciente";
  const firstName = patientName.split(" ")[0];
  const initials = patientName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!patientId || !patient) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
          <UsersIcon className="w-10 h-10 text-indigo-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Portal do Paciente</h2>
        <p className="text-slate-500 text-sm">
          Acesse este link através do link enviado pela sua clínica.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20 max-w-md mx-auto shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-b-[40px] -z-0"></div>

      {/* Header */}
      <div className="pt-12 px-6 pb-6 relative z-10 flex justify-between items-center text-white">
        <div>
          <p className="text-indigo-100 text-sm font-medium">{greeting},</p>
          <h1 className="text-2xl font-bold">{firstName}</h1>
        </div>
        <div className="w-12 h-12 rounded-full border-2 border-white/30 bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-lg">
          {initials}
        </div>
      </div>

      <div className="px-6 space-y-6 relative z-10">
        {activeTab === "home" && (
          <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
            {/* Hero Stats: Streak + Points */}
            <div className="flex gap-4">
              <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center group active:scale-95 transition-all">
                <span className="text-2xl mb-1 animate-bounce">🔥</span>
                <span className="text-xl font-black text-slate-800">{streak} dias</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Frequência
                </span>
              </div>
              <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center group active:scale-95 transition-all">
                <span className="text-2xl mb-1">💎</span>
                <span className="text-xl font-black text-slate-800">{currentPoints}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Pontos
                </span>
              </div>
            </div>

            {/* Gamification Level Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[32px] p-6 text-white shadow-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <TrophyIcon className="w-5 h-5 text-amber-300" />
                      <span className="text-xs font-bold text-indigo-100 uppercase tracking-widest">
                        Nível {currentLevel}
                      </span>
                    </div>
                    <h2 className="text-2xl font-black tracking-tight">
                      {currentLevel > 10
                        ? "Mestre Fisio"
                        : currentLevel > 5
                          ? "Super Atleta"
                          : "Iniciante"}
                    </h2>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                    <SparklesIcon className="w-8 h-8 text-amber-200" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black text-indigo-100 uppercase tracking-widest">
                    <span>Progresso para Nível {currentLevel + 1}</span>
                    <span>{Math.round(progressToNextLevel)}%</span>
                  </div>
                  <div className="h-3 bg-black/20 rounded-full overflow-hidden border border-white/10 p-0.5">
                    <div
                      className="bg-gradient-to-r from-amber-300 to-yellow-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(252,211,77,0.5)]"
                      style={{ width: `${progressToNextLevel}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Badges Collection */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 px-1 flex items-center justify-between">
                Suas Conquistas
                <span className="text-[10px] text-indigo-600 font-black uppercase cursor-pointer">
                  Ver todas
                </span>
              </h3>
              <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="min-w-[130px] bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center text-center group active:scale-95 transition-all"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-2xl mb-2 grayscale group-hover:grayscale-0 transition-all duration-500 bg-gradient-to-b group-hover:from-amber-50 group-hover:to-orange-50">
                      {badge.icon}
                    </div>
                    <p className="text-[10px] font-black text-slate-800 leading-tight mb-1 uppercase">
                      {badge.name}
                    </p>
                    <p className="text-[8px] text-slate-400 font-medium leading-tight">
                      {badge.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Appointment Card */}
            {nextAppointment ? (
              <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden group">
                <div className="absolute right-0 top-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <span className="inline-block bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border border-white/5">
                  Próxima Sessão
                </span>
                <h3 className="text-lg font-bold mb-1">
                  {new Date(nextAppointment.startTime).toLocaleDateString("pt-BR", {
                    weekday: "long",
                    day: "2-digit",
                    month: "short",
                  })}
                  ,{" "}
                  {new Date(nextAppointment.startTime).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </h3>
                <p className="text-slate-400 text-xs mb-5 flex items-center gap-2">
                  <UsersIcon className="w-3 h-3" /> Com{" "}
                  {nextAppointment.therapistName || "Fisioterapeuta"} •{" "}
                  {nextAppointment.type === "telemedicina" ? "📱 Online" : "🏥 Presencial"}
                </p>
                {nextAppointment.meetLink ? (
                  <a
                    href={nextAppointment.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-sky-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                  >
                    <VideoIcon className="w-4 h-4" /> Entrar na Consulta
                  </a>
                ) : (
                  <div className="w-full py-3 bg-white/5 text-slate-400 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-white/10">
                    <CheckCircleIcon className="w-4 h-4" /> Agendado
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 rounded-3xl p-6 text-white text-center border border-white/5 shadow-xl">
                <p className="text-slate-400 text-sm font-medium">Nenhuma consulta agendada.</p>
                <button className="mt-4 px-6 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                  Solicitar Horário
                </button>
              </div>
            )}

            {/* Daily Tasks / Missions */}
            <div>
              <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="font-bold text-slate-800">Missões de Hoje</h3>
                <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase">
                  {tasks.filter((t) => t.completed).length}/{tasks.length} Concluídas
                </span>
              </div>
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer group ${task.completed ? "bg-emerald-50/50 border-emerald-100 opacity-70" : "bg-white border-slate-100 hover:border-indigo-200 shadow-sm"}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${task.completed ? "bg-emerald-500 border-emerald-500 text-white rotate-[360deg]" : "border-slate-200 group-hover:border-indigo-400"}`}
                      >
                        {task.completed ? (
                          <CheckCircleIcon className="w-5 h-5" />
                        ) : (
                          <DumbbellIcon className="w-4 h-4 text-slate-300 group-hover:text-indigo-400" />
                        )}
                      </div>
                      <div>
                        <span
                          className={`text-sm font-bold block ${task.completed ? "text-emerald-900 line-through" : "text-slate-700"}`}
                        >
                          {task.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          Meta: {task.points / 10} séries
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-[10px] font-black px-2 py-1 rounded-lg ${task.completed ? "text-emerald-600 bg-emerald-100" : "text-indigo-600 bg-indigo-50"}`}
                      >
                        +{task.points} PTS
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pain Level Tracker */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-24 h-24 bg-rose-50 rounded-full blur-3xl -mr-12 -mt-12 opacity-50"></div>
              <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-rose-500" /> Como está sua dor?
              </h3>

              <div className="space-y-6">
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={painLevel}
                  onChange={(e) => setPainLevel(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between">
                  {[0, 2, 4, 6, 8, 10].map((v) => (
                    <span
                      key={v}
                      className={`text-[10px] font-black ${painLevel === v ? "text-indigo-600 scale-125" : "text-slate-300"} transition-all`}
                    >
                      {v}
                    </span>
                  ))}
                </div>

                <button
                  onClick={async () => {
                    await addDoc(collection(db, "pain_logs"), {
                      patientId,
                      level: painLevel,
                      date: new Date().toISOString(),
                      createdAt: serverTimestamp(),
                    });
                    toast.success("Nível de dor registrado!", { icon: "📊" });
                  }}
                  className="w-full py-4 bg-slate-50 hover:bg-slate-100 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-slate-100 active:scale-[0.98]"
                >
                  Salvar Registro Diário
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "workouts" && (
          <div className="space-y-4 animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900">Seu Plano</h2>
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2 py-1 rounded">
                  {exercises.length} exercício{exercises.length !== 1 ? "s" : ""}
                </span>
              </div>
              {exercises.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">Nenhuma prescrição ativa.</p>
              ) : (
                <div className="space-y-4">
                  {exercises.map((ex: any, i: number) => (
                    <div
                      key={i}
                      className="flex gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors cursor-pointer group"
                    >
                      {ex.imageUrl ? (
                        <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden shrink-0 relative">
                          <img
                            src={ex.imageUrl}
                            alt={ex.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
                              <PlayIcon className="w-4 h-4 text-indigo-600 ml-0.5" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="w-20 h-20 bg-indigo-100 rounded-lg shrink-0 flex items-center justify-center">
                          <DumbbellIcon className="w-8 h-8 text-indigo-400" />
                        </div>
                      )}
                      <div className="flex flex-col justify-center">
                        <h4 className="font-bold text-slate-800">{ex.name}</h4>
                        <p className="text-xs text-slate-500 mb-2">
                          {ex.sets && ex.reps ? `${ex.sets}x${ex.reps}` : ex.duration || ""}
                        </p>
                        {ex.notes && (
                          <p className="text-xs text-slate-400 line-clamp-2">{ex.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "progress" && (
          <div className="space-y-4 animate-in slide-in-from-right-4 fade-in duration-300">
            {/* Auto-Avaliação Postural Link */}
            <button
              onClick={() => router.push(`/patient-app/postural?patientId=${patientId}`)}
              className="w-full p-4 bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl text-white flex items-center justify-between shadow-lg shadow-indigo-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <ActivityIcon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold">Auto-Avaliação Postural</p>
                  <p className="text-[10px] text-indigo-100">Envie fotos para análise do Fisio</p>
                </div>
              </div>
              <ChevronRightIcon className="w-5 h-5 opacity-50" />
            </button>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Histórico de Sessões</h2>
              {sessions.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">
                  Nenhuma sessão registrada ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {sessions.map((s: any) => (
                    <div
                      key={s.id}
                      className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100"
                    >
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <ClockIcon className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">
                          {new Date(s.date).toLocaleDateString("pt-BR", {
                            weekday: "long",
                            day: "2-digit",
                            month: "long",
                          })}
                        </p>
                        {s.mainComplaint && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                            {s.mainComplaint}
                          </p>
                        )}
                        {s.evaScale !== undefined && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-white border border-slate-200 rounded text-xs text-slate-600">
                            Dor: {s.evaScale}/10
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-[500px] flex flex-col animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700">
                FF
              </div>
              <div>
                <h3 className="font-bold text-slate-900">FisioFlow Atendimento</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Online agora
                </p>
              </div>
            </div>
            <div className="flex-1 p-4 bg-slate-50 space-y-4 overflow-y-auto">
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none text-sm text-slate-600 shadow-sm max-w-[80%]">
                  Olá {firstName}! Como posso ajudar hoje?
                </div>
              </div>
            </div>
            <div className="p-3 border-t border-slate-100">
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-slate-100 border-0 rounded-xl px-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none py-2.5"
                  placeholder="Digite sua mensagem..."
                />
                <button className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">
                  <svg
                    className="w-5 h-5 rotate-90"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <PatientBottomNav tab={activeTab} setTab={setActiveTab} />
    </div>
  );
}
