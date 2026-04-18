"use client";

import { DownloadIcon, FileTextIcon as FilePdfIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import EditAppointmentModal from "../../components/EditAppointmentModal";
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ListIcon,
  PlusIcon,
  SettingsIcon,
  TrendingUpIcon,
  UsersIcon,
  WalletIcon,
} from "../../components/Icons";
import MobileAgenda from "../../components/MobileAgenda";
import NewAppointmentModal from "../../components/NewAppointmentModal";
import ScheduleTable from "../../components/ScheduleTable";
import WaitlistModal from "../../components/WaitlistModal";
import WeeklyCalendar from "../../components/WeeklyCalendar";
import { useAuth } from "../../hooks/useAuth";
import { useFeatureFlag } from "../../hooks/useRemoteConfig";
import { useRouter } from "../../hooks/useRouter";
import { api } from "../../services/api";
import { calendar } from "../../services/calendar";
import type { Appointment } from "../../types";

const PHYSIOS = [
  { id: "t1", name: "Dr. Pedro" },
  { id: "t2", name: "Dra. Sofia" },
  { id: "t3", name: "Dr. João" },
  { id: "t4", name: "Dra. Ana" },
];

const STATUS_OPTIONS = [
  { value: "scheduled", label: "Agendado" },
  { value: "confirmed", label: "Confirmado" },
  { value: "completed", label: "Realizado" },
  { value: "pending", label: "Pendente" },
  { value: "cancelled", label: "Cancelado" },
  { value: "no_show", label: "No-Show" },
];

export default function AgendaPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const [capacityAlertData, setCapacityAlertData] = useState<{
    date: string;
    time: string;
    patientName: string;
    count: number;
    rawData: any;
  } | null>(null);
  const [newAppointmentInitialData, setNewAppointmentInitialData] = useState<
    { date?: string; time?: string } | undefined
  >(undefined);
  const [waitlistInitialData, setWaitlistInitialData] = useState<
    { date?: string; time?: string; patientName?: string } | undefined
  >(undefined);

  // View State
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");

  // Filter States - Default to today
  const todayStr = new Date().toISOString().split("T")[0];
  const [filterDate, setFilterDate] = useState(todayStr);
  const [filterPhysio, setFilterPhysio] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const { profile } = useAuth();
  const calendarSyncEnabled = useFeatureFlag("enable_calendar_sync");
  const [calendarConnected, setCalendarConnected] = useState(false);

  useEffect(() => {
    if (!profile?.clinicId) return;

    setLoading(true);
    const unsubscribe = api.appointments.subscribe(profile.clinicId, (data) => {
      setAppointments(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.clinicId]);

  // Filter Logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const matchesPhysio = filterPhysio === "all" || apt.therapistId === filterPhysio;
      const matchesStatus = filterStatus === "all" || apt.status === filterStatus;
      return matchesPhysio && matchesStatus;
    });
  }, [appointments, filterPhysio, filterStatus]);

  // Derived Metrics for KPI Bar
  const agendaMetrics = useMemo(() => {
    // Filter for the specific view period (Simplify to "Selected Date" for KPIs to be precise)
    const dailyAppointments = filteredAppointments.filter((a) =>
      a.startTime.startsWith(filterDate)
    );

    const total = dailyAppointments.length;
    const confirmed = dailyAppointments.filter(
      (a) => a.status === "confirmed" || a.status === "completed"
    ).length;
    const pending = dailyAppointments.filter(
      (a) => a.status === "pending" || a.status === "scheduled"
    ).length;

    // Mock Revenue Calculation (Avg 150 per session)
    const projectedRevenue = dailyAppointments
      .filter((a) => a.status !== "cancelled" && a.status !== "no_show")
      .reduce((acc, curr) => acc + (curr.duration > 45 ? 200 : 120), 0);

    // Occupancy (Assuming 8h day * number of physios selected)
    const activePhysiosCount = filterPhysio === "all" ? PHYSIOS.length : 1;
    const totalCapacityMinutes = activePhysiosCount * 8 * 60; // 8 hours
    const bookedMinutes = dailyAppointments
      .filter((a) => a.status !== "cancelled")
      .reduce((acc, curr) => acc + curr.duration, 0);

    const occupancyRate =
      totalCapacityMinutes > 0 ? Math.round((bookedMinutes / totalCapacityMinutes) * 100) : 0;

    return { total, confirmed, pending, projectedRevenue, occupancyRate };
  }, [filteredAppointments, filterDate, filterPhysio]);

  const handleAppointmentUpdate = async (updatedApt: Appointment) => {
    // Optimistic update for Drag & Drop
    setAppointments((prev) => prev.map((a) => (a.id === updatedApt.id ? updatedApt : a)));

    try {
      // Persist
      await api.appointments.update(updatedApt.id, {
        startTime: updatedApt.startTime,
        endTime: updatedApt.endTime,
        duration: updatedApt.duration,
      });

      const newDate = new Date(updatedApt.startTime);
      const formattedDate = newDate.toLocaleDateString("pt-BR");
      const formattedTime = newDate.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const statusLabel =
        STATUS_OPTIONS.find((s) => s.value === updatedApt.status)?.label || updatedApt.status;

      toast.success("Agendamento atualizado!", {
        description: `${updatedApt.patientName} movido para ${formattedDate} às ${formattedTime}. Status: ${statusLabel}`,
      });
    } catch (_error) {
      toast.error("Erro ao reagendar o agendamento.");
    }
  };

  const handleNewAppointmentSubmit = async (data: any) => {
    const dateStr = data.date;
    const timeStr = data.time;
    const startIso = `${dateStr}T${timeStr}:00`;
    const duration = parseInt(data.duration, 10);
    const start = new Date(startIso);
    const end = new Date(start.getTime() + duration * 60000);

    // Check capacity (Mock logic: max 2 appointments per time slot)
    const existingAtTime = appointments.filter(
      (a) => a.startTime === startIso && a.status !== "cancelled"
    );
    if (existingAtTime.length >= 2) {
      setCapacityAlertData({
        date: dateStr,
        time: timeStr,
        patientName: data.patientName,
        count: existingAtTime.length,
        rawData: data,
      });
      setIsNewModalOpen(false);
      return;
    }

    await confirmAppointmentCreation(data, startIso, end.toISOString(), duration);
  };

  const confirmAppointmentCreation = async (
    data: any,
    startIso: string,
    endIso: string,
    duration: number
  ) => {
    if (!profile?.clinicId) return;

    const newApt = await api.appointments.create(profile.clinicId, {
      startTime: startIso,
      endTime: endIso,
      duration: duration,
      patientId: data.type === "Bloqueio" ? "block" : data.patientId || "p_new",
      patientName: data.patientName,
      therapistId: data.physioId,
      therapistName: "Dr. (Selecionado)",
      type: data.type,
      status: data.type === "Bloqueio" ? "blocked" : "scheduled",
      reminderSent: false,
    });

    setAppointments((prev) => [...prev, newApt]);
    setNewAppointmentInitialData(undefined);
  };

  const handleEditSubmit = async (data: any) => {
    const startIso = `${data.date}T${data.time}:00`;
    const duration = parseInt(data.duration, 10);
    const start = new Date(startIso);
    const end = new Date(start.getTime() + duration * 60000);

    const updatePayload = {
      patientName: data.patientName,
      startTime: startIso,
      endTime: end.toISOString(),
      duration: duration,
      type: data.type,
      status: data.status,
      therapistId: data.physioId,
      notes: data.notes,
      isPaid: data.isPaid,
      paymentType: data.paymentType,
      sessionValue: data.sessionValue,
      paymentMethod: data.paymentMethod,
    };
    await api.appointments.update(data.id, updatePayload);

    // Preserve existing fields (like patientId) that are not in the form but are in the Appointment type
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id === data.id) {
          return { ...a, ...updatePayload };
        }
        return a;
      })
    );

    setEditingAppointment(null);

    // Waitlist Check
    if (data.status === "cancelled" && profile?.clinicId) {
      const matches = await api.waitlist.findMatches(profile.clinicId, data.date, data.time);
      if (matches.length > 0) {
        if (
          confirm(
            `Encontrados ${matches.length} pacientes na lista de espera para este horário. Deseja ver a lista?`
          )
        ) {
          // Logic to open waitlist modal or navigate
          alert(`Pacientes sugeridos: ${matches.map((m) => m.patientName).join(", ")}`);
        }
      }
    }
  };

  const resetFilters = () => {
    setFilterPhysio("all");
    setFilterStatus("all");
    setFilterDate(new Date().toISOString().split("T")[0]); // Reset to actual today
  };

  const changeWeek = (days: number) => {
    // Add time to prevent timezone shift issues on simple date strings
    const current = new Date(`${filterDate}T12:00:00`);
    current.setDate(current.getDate() + days);
    setFilterDate(current.toISOString().split("T")[0]);
  };

  const handleSlotClick = (date: string, time: string, isBlock?: boolean) => {
    if (isBlock) {
      setNewAppointmentInitialData({ date, time, type: "Bloqueio" } as any);
    } else {
      setNewAppointmentInitialData({ date, time });
    }
    setIsNewModalOpen(true);
  };

  const _handleBlockSlot = async (date: string, time: string, physioId: string) => {
    if (!profile?.clinicId) return;
    const startIso = `${date}T${time}:00`;
    const end = new Date(new Date(startIso).getTime() + 60 * 60000); // 1 hour block

    const newApt = await api.appointments.create(profile.clinicId, {
      startTime: startIso,
      endTime: end.toISOString(),
      duration: 60,
      patientId: "block",
      patientName: "Bloqueio",
      therapistId: physioId,
      therapistName: PHYSIOS.find((p) => p.id === physioId)?.name || "Profissional",
      type: "Bloqueio",
      status: "confirmed",
      reminderSent: false,
      notes: "Horário bloqueado",
    });

    setAppointments((prev) => [...prev, newApt]);
    toast.success("Horário bloqueado com sucesso!");
  };

  const exportToPDF = async () => {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();
    doc.text(`Agenda - ${new Date(filterDate).toLocaleDateString("pt-BR")}`, 14, 15);

    const dailyAppointments = filteredAppointments
      .filter((a) => a.startTime.startsWith(filterDate))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const tableData = dailyAppointments.map((apt) => [
      new Date(apt.startTime).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      apt.patientName,
      apt.therapistName,
      apt.type,
      STATUS_OPTIONS.find((s) => s.value === apt.status)?.label || apt.status,
    ]);

    autoTable(doc, {
      head: [["Horário", "Paciente", "Profissional", "Tipo", "Status"]],
      body: tableData,
      startY: 20,
    });

    doc.save(`agenda_${filterDate}.pdf`);
    toast.success("Agenda exportada para PDF!");
  };

  const exportToExcel = async () => {
    const XLSX = await import("xlsx");
    const dailyAppointments = filteredAppointments
      .filter((a) => a.startTime.startsWith(filterDate))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const worksheet = XLSX.utils.json_to_sheet(
      dailyAppointments.map((apt) => ({
        Data: new Date(apt.startTime).toLocaleDateString("pt-BR"),
        Horário: new Date(apt.startTime).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        Paciente: apt.patientName,
        Profissional: apt.therapistName,
        Tipo: apt.type,
        Status: STATUS_OPTIONS.find((s) => s.value === apt.status)?.label || apt.status,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Agenda");
    XLSX.writeFile(workbook, `agenda_${filterDate}.xlsx`);
    toast.success("Agenda exportada para Excel!");
  };

  const isMobileAppMode =
    typeof window !== "undefined" && window.location.search.includes("mode=app");

  if (isMobileAppMode) {
    return (
      <>
        <MobileAgenda
          appointments={filteredAppointments}
          filterDate={filterDate}
          setFilterDate={setFilterDate}
          onNewAppointment={(time?: string) => {
            setNewAppointmentInitialData({ date: filterDate, time });
            setIsNewModalOpen(true);
          }}
          onEditAppointment={setEditingAppointment}
        />

        <NewAppointmentModal
          isOpen={isNewModalOpen}
          onClose={() => setIsNewModalOpen(false)}
          onSubmit={handleNewAppointmentSubmit}
          initialData={newAppointmentInitialData}
        />

        <EditAppointmentModal
          isOpen={!!editingAppointment}
          onClose={() => setEditingAppointment(null)}
          appointment={editingAppointment}
          onSubmit={handleEditSubmit}
          onDelete={async (id) => {
            try {
              await api.appointments.delete(id);
              setAppointments((prev) => prev.filter((a) => a.id !== id));
              setEditingAppointment(null);
              toast.success("Agendamento excluído com sucesso!");
            } catch (_error) {
              toast.error("Erro ao excluir agendamento");
            }
          }}
        />

        <WaitlistModal
          isOpen={isWaitlistModalOpen}
          onClose={() => setIsWaitlistModalOpen(false)}
          initialData={waitlistInitialData || { date: filterDate }}
        />
      </>
    );
  }

  return (
    <div className="space-y-4 min-h-screen flex flex-col p-6">
      {/* 1. KPI / Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2 flex-shrink-0">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Agendamentos (Dia)
          </span>
          <div className="flex items-end justify-between">
            <span className="text-xl font-bold text-slate-900">{agendaMetrics.total}</span>
            <div className="bg-blue-50 text-blue-600 p-1 rounded-lg">
              <CalendarIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Receita Projetada
          </span>
          <div className="flex items-end justify-between">
            <span className="text-xl font-bold text-slate-900">
              R$ {agendaMetrics.projectedRevenue.toLocaleString("pt-BR")}
            </span>
            <div className="bg-emerald-50 text-emerald-600 p-1 rounded-lg">
              <WalletIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Taxa de Ocupação
          </span>
          <div className="flex items-end justify-between">
            <span
              className={`text-xl font-bold ${agendaMetrics.occupancyRate > 80 ? "text-amber-500" : "text-slate-900"}`}
            >
              {agendaMetrics.occupancyRate}%
            </span>
            <div className="bg-purple-50 text-purple-600 p-1 rounded-lg">
              <TrendingUpIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2 rounded-full overflow-hidden">
            <div
              className="bg-purple-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${agendaMetrics.occupancyRate}%` }}
            ></div>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Pendentes
          </span>
          <div className="flex items-end justify-between">
            <span className="text-xl font-bold text-slate-900">{agendaMetrics.pending}</span>
            <div
              className={`p-1 rounded-lg ${agendaMetrics.pending > 0 ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-400"}`}
            >
              <AlertCircleIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Controls & View Switcher */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
        {/* Navigation & Date */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
            <button
              onClick={() => changeWeek(-7)}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-slate-500 hover:text-primary transition-all"
              title="Semana Anterior"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <button
              onClick={resetFilters}
              className="px-3 py-1 text-xs font-bold text-slate-700 hover:text-primary transition-colors"
              title="Ir para Hoje"
            >
              Hoje
            </button>
            <button
              onClick={() => changeWeek(7)}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-slate-500 hover:text-primary transition-all"
              title="Próxima Semana"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="h-6 w-px bg-slate-200 mx-2"></div>

          {/* Date Input */}
          <div className="relative group">
            <CalendarIcon className="h-4 w-4 text-slate-400 absolute left-2 top-2 pointer-events-none group-focus-within:text-primary" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
            />
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Physio Filter */}
          <div className="relative hidden md:block">
            <select
              value={filterPhysio}
              onChange={(e) => setFilterPhysio(e.target.value)}
              className="pl-3 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer appearance-none font-medium"
            >
              <option value="all">Todos Profissionais</option>
              {PHYSIOS.map((physio) => (
                <option key={physio.id} value={physio.id}>
                  {physio.name}
                </option>
              ))}
            </select>
            <UsersIcon className="absolute right-2 top-2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>

          {/* View Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode("calendar")}
              className={`p-1.5 rounded-md transition-all ${viewMode === "calendar" ? "bg-white text-primary shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
              title="Visualização em Grade"
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-white text-primary shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
              title="Visualização em Lista"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="h-6 w-px bg-slate-200 mx-1"></div>

          <button
            onClick={exportToPDF}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar PDF"
          >
            <FilePdfIcon className="w-5 h-5" />
          </button>
          <button
            onClick={exportToExcel}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar Excel"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button
            onClick={() => router.push("/agenda/settings")}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Configurações da Agenda"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
          {calendarSyncEnabled && (
            <button
              onClick={async () => {
                const ok = await calendar.connect();
                if (ok) setCalendarConnected(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${calendarConnected ? "bg-emerald-100 text-emerald-700" : "bg-blue-50 text-blue-700 hover:bg-blue-100"}`}
              title="Sincronizar com Google Calendar"
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="hidden sm:inline">
                {calendarConnected ? "Calendar Conectado" : "Conectar Calendar"}
              </span>
            </button>
          )}

          <button
            onClick={() => {
              setNewAppointmentInitialData({ date: filterDate, time: "08:00" });
              // Hack to open modal with Bloqueio type selected
              // We will just open the modal and the user can select Bloqueio
              setIsNewModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors shadow-sm"
          >
            <AlertCircleIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Bloquear Horário</span>
          </button>
          <button
            onClick={() => {
              setNewAppointmentInitialData(undefined);
              setIsNewModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm ml-auto"
          >
            <PlusIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Agendar</span>
          </button>
          <button
            onClick={() => {
              setWaitlistInitialData(undefined);
              setIsWaitlistModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-bold hover:bg-amber-600 transition-colors shadow-sm"
          >
            <UsersIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Lista de Espera</span>
          </button>
        </div>
      </div>

      {/* 5. Main Content (Calendar or List) */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : null}

        {/* Tarefas do Dia (Agenda Sync Power-Up Mock) */}
        <div className="bg-emerald-50 border-b border-emerald-100 p-3 flex items-center gap-3">
          <div className="bg-emerald-100 p-1.5 rounded-md text-emerald-600">
            <CheckCircleIcon className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-emerald-800">Tarefas para Hoje</h4>
            <p className="text-xs text-emerald-600">
              2 tarefas sincronizadas do seu quadro de projetos.
            </p>
          </div>
          <button
            onClick={() => router.push("/tasks")}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-100/50 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Ver Quadro
          </button>
        </div>

        <div className="hidden md:block">
          {viewMode === "calendar" ? (
            <WeeklyCalendar
              currentDate={filterDate}
              appointments={filteredAppointments}
              onAppointmentClick={(apt) => setEditingAppointment(apt)}
              onAppointmentUpdate={handleAppointmentUpdate}
              onSlotClick={handleSlotClick}
            />
          ) : (
            <div className="overflow-y-auto">
              <ScheduleTable
                appointments={filteredAppointments.filter((a) =>
                  a.startTime.startsWith(filterDate)
                )}
              />
            </div>
          )}
        </div>
        <div className="md:hidden">
          <MobileAgenda
            appointments={filteredAppointments}
            filterDate={filterDate}
            setFilterDate={setFilterDate}
            onNewAppointment={(time) => {
              setNewAppointmentInitialData({ date: filterDate, time });
              setIsNewModalOpen(true);
            }}
            onEditAppointment={(apt) => setEditingAppointment(apt)}
          />
        </div>
      </div>

      {/* Modals */}
      <NewAppointmentModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSubmit={handleNewAppointmentSubmit}
        initialData={newAppointmentInitialData}
      />

      <EditAppointmentModal
        isOpen={!!editingAppointment}
        onClose={() => setEditingAppointment(null)}
        appointment={editingAppointment}
        onSubmit={handleEditSubmit}
        onDelete={async (id) => {
          try {
            await api.appointments.delete(id);
            setAppointments((prev) => prev.filter((a) => a.id !== id));
            setEditingAppointment(null);
            toast.success("Agendamento excluído com sucesso!");
          } catch (_error) {
            toast.error("Erro ao excluir agendamento");
          }
        }}
      />

      <WaitlistModal
        isOpen={isWaitlistModalOpen}
        onClose={() => setIsWaitlistModalOpen(false)}
        initialData={waitlistInitialData || { date: filterDate }}
      />

      {capacityAlertData && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
                <AlertCircleIcon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Capacidade Máxima Atingida</h3>
              <p className="text-slate-600 text-sm mb-6">
                Este horário já possui {capacityAlertData.count} agendamentos. Deseja forçar o
                agendamento ou adicionar o paciente à lista de espera?
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setWaitlistInitialData({
                      date: capacityAlertData.date,
                      time: capacityAlertData.time,
                      patientName: capacityAlertData.patientName,
                    });
                    setCapacityAlertData(null);
                    setIsWaitlistModalOpen(true);
                  }}
                  className="w-full py-2.5 bg-amber-500 text-white rounded-lg font-semibold hover:bg-amber-600 transition-colors"
                >
                  Adicionar à Lista de Espera
                </button>
                <button
                  onClick={async () => {
                    const startIso = `${capacityAlertData.date}T${capacityAlertData.time}:00`;
                    const duration = parseInt(capacityAlertData.rawData.duration, 10);
                    const start = new Date(startIso);
                    const end = new Date(start.getTime() + duration * 60000);
                    await confirmAppointmentCreation(
                      capacityAlertData.rawData,
                      startIso,
                      end.toISOString(),
                      duration
                    );
                    setCapacityAlertData(null);
                  }}
                  className="w-full py-2.5 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
                >
                  Forçar Agendamento
                </button>
                <button
                  onClick={() => setCapacityAlertData(null)}
                  className="w-full py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
