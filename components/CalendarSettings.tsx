import { useState } from "react";
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  GoogleIcon,
  MicrosoftIcon,
  PlusIcon,
  TrashIcon,
} from "./Icons";

type ScheduleCapacity = {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  capacity: number;
};

const DAYS = [
  { value: "1", label: "Segunda-feira" },
  { value: "2", label: "Terça-feira" },
  { value: "3", label: "Quarta-feira" },
  { value: "4", label: "Quinta-feira" },
  { value: "5", label: "Sexta-feira" },
  { value: "6", label: "Sábado" },
  { value: "0", label: "Domingo" },
];

const CalendarSettings = () => {
  const [connected, setConnected] = useState({ google: true, outlook: false });
  const [schedules, setSchedules] = useState<ScheduleCapacity[]>([
    { id: "1", dayOfWeek: "1", startTime: "08:00", endTime: "12:00", capacity: 2 },
    { id: "2", dayOfWeek: "1", startTime: "13:00", endTime: "18:00", capacity: 2 },
  ]);

  const [newSchedule, setNewSchedule] = useState({
    dayOfWeek: "1",
    startTime: "08:00",
    endTime: "18:00",
    capacity: 1,
  });

  const handleAddSchedule = () => {
    if (!newSchedule.startTime || !newSchedule.endTime || newSchedule.capacity < 1) {
      alert("Preencha todos os campos corretamente.");
      return;
    }

    if (newSchedule.startTime >= newSchedule.endTime) {
      alert("O horário de início deve ser menor que o horário de término.");
      return;
    }

    const newId = Math.random().toString(36).substring(2, 9);
    setSchedules([...schedules, { ...newSchedule, id: newId }]);

    // Reset values somewhat, keep the day for convenience
    setNewSchedule({ ...newSchedule, startTime: "08:00", endTime: "18:00", capacity: 1 });
  };

  const handleRemoveSchedule = (id: string) => {
    setSchedules(schedules.filter((s) => s.id !== id));
  };

  const getDayLabel = (val: string) => DAYS.find((d) => d.value === val)?.label || val;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-2">
          <ClockIcon className="w-6 h-6 text-primary" />
          Horários e Capacidade de Atendimento
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Configure os horários de funcionamento da clínica e quantos pacientes podem ser atendidos
          simultaneamente.
        </p>

        <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Adicionar Novo Horário</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Dia da Semana</label>
              <select
                value={newSchedule.dayOfWeek}
                onChange={(e) => setNewSchedule({ ...newSchedule, dayOfWeek: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              >
                {DAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Início</label>
              <input
                type="time"
                value={newSchedule.startTime}
                onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Término</label>
              <input
                type="time"
                value={newSchedule.endTime}
                onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Capacidade</label>
              <input
                type="number"
                min="1"
                value={newSchedule.capacity}
                onChange={(e) =>
                  setNewSchedule({ ...newSchedule, capacity: parseInt(e.target.value, 10) || 1 })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAddSchedule}
              className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition-colors flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" /> Adicionar Horário
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Horários Configurados</h3>
          {schedules.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center border border-dashed border-slate-300 rounded-lg">
              Nenhum horário configurado.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-700">Dia</th>
                    <th className="px-4 py-3 font-semibold text-slate-700">Horário</th>
                    <th className="px-4 py-3 font-semibold text-slate-700 text-center">
                      Capacidade
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-700 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schedules
                    .sort(
                      (a, b) =>
                        parseInt(a.dayOfWeek, 10) - parseInt(b.dayOfWeek, 10) ||
                        a.startTime.localeCompare(b.startTime)
                    )
                    .map((schedule) => (
                      <tr key={schedule.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {getDayLabel(schedule.dayOfWeek)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {schedule.startTime} às {schedule.endTime}
                        </td>
                        <td className="px-4 py-3 text-slate-900 text-center font-semibold bg-slate-50">
                          {schedule.capacity}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleRemoveSchedule(schedule.id)}
                            className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            title="Remover horário"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-2">
          <CalendarIcon className="w-6 h-6 text-primary" />
          Integrações de Calendário
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Sincronize seus agendamentos do FisioFlow com calendários externos.
        </p>

        <div className="space-y-4">
          {/* Google */}
          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center shadow-sm">
                <GoogleIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Google Calendar</h3>
                <p className="text-xs text-slate-500">Sincronizar eventos com sua conta Google.</p>
              </div>
            </div>
            <button
              onClick={() => setConnected((p) => ({ ...p, google: !p.google }))}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                connected.google
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {connected.google ? (
                <>
                  {" "}
                  <CheckCircleIcon className="w-4 h-4" /> Conectado{" "}
                </>
              ) : (
                <>
                  {" "}
                  <PlusIcon className="w-4 h-4" /> Conectar{" "}
                </>
              )}
            </button>
          </div>

          {/* Outlook */}
          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center shadow-sm">
                <MicrosoftIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Outlook Calendar</h3>
                <p className="text-xs text-slate-500">
                  Sincronizar eventos com sua conta Microsoft.
                </p>
              </div>
            </div>
            <button
              onClick={() => setConnected((p) => ({ ...p, outlook: !p.outlook }))}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                connected.outlook
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {connected.outlook ? (
                <>
                  {" "}
                  <CheckCircleIcon className="w-4 h-4" /> Conectado{" "}
                </>
              ) : (
                <>
                  {" "}
                  <PlusIcon className="w-4 h-4" /> Conectar{" "}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
        <div className="mt-0.5 text-blue-600">
          <CalendarIcon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-blue-800 text-sm">Como funciona a sincronização?</h4>
          <p className="text-sm text-blue-600 mt-1">
            A sincronização é bidirecional. Agendamentos criados no FisioFlow aparecem no seu
            calendário pessoal, e eventos pessoais bloqueiam horários na agenda da clínica para
            evitar conflitos.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CalendarSettings;
