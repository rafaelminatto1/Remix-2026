import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import { whatsapp } from "../services/whatsapp";
import type { WaitlistEntry, WaitlistFormData } from "../types";
import {
  AlertCircleIcon,
  ClipboardListIcon,
  MessageCircleIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "./Icons";
import NewWaitlistModal from "./NewWaitlistModal";

interface WaitlistProps {
  onNewEntry?: () => void;
  lastUpdate?: number;
}

const Waitlist: React.FC<WaitlistProps> = ({ onNewEntry, lastUpdate }) => {
  const { profile } = useAuth();
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEntry, setEditingEntry] = useState<WaitlistEntry | null>(null);
  const [offeringSlot, setOfferingSlot] = useState<{
    entry: WaitlistEntry;
    day: string;
    time: string;
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [indexError, setIndexError] = useState(false);

  const fetchWaitlist = async () => {
    if (!profile?.clinicId) return;
    setLoading(true);
    setIndexError(false);
    try {
      const data = await api.waitlist.list(profile.clinicId);
      setEntries(data);
    } catch (e: any) {
      // Índice do Firestore pode ainda estar sendo construído após deploy
      if (e?.message?.includes("index") || e?.code === "failed-precondition") {
        setIndexError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaitlist();
  }, [fetchWaitlist]);

  const handleDelete = async (id: string) => {
    if (confirm("Remover paciente da lista de espera?")) {
      await api.waitlist.delete(id);
      fetchWaitlist();
    }
  };

  const handleEdit = (entry: WaitlistEntry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleOfferSlot = (entry: WaitlistEntry) => {
    if (!entry.phone) {
      toast.error("Paciente sem WhatsApp cadastrado na lista.");
      return;
    }

    // Sugestão inicial baseada na preferência
    const day = entry.preferredDays[0] || "Segunda-feira";
    const time =
      entry.preferredPeriods[0] === "morning"
        ? "08:00"
        : entry.preferredPeriods[0] === "afternoon"
          ? "14:00"
          : "18:00";

    setOfferingSlot({ entry, day, time });
  };

  const confirmOfferSlot = async () => {
    if (!offeringSlot) return;
    const { entry, day, time } = offeringSlot;

    try {
      await whatsapp.sendSlotOffer({
        phone: entry.phone!,
        patientName: entry.patientName,
        day,
        time,
      });

      await api.waitlist.update(entry.id, { status: "offered" });
      toast.success(`Oferta enviada para ${entry.patientName}!`);
      setOfferingSlot(null);
      fetchWaitlist();
    } catch (_error) {
      toast.error("Erro ao enviar WhatsApp.");
    }
  };

  const handleModalSubmit = async (data: WaitlistFormData) => {
    if (!profile?.clinicId) return;

    if (editingEntry) {
      await api.waitlist.update(editingEntry.id, {
        patientName: data.patientName,
        phone: data.phone,
        priority: data.priority,
        preferredDays: data.days,
        preferredPeriods: data.periods,
      });
      toast.success("Paciente atualizado na lista.");
    } else {
      await api.waitlist.create(profile.clinicId, {
        patientName: data.patientName,
        phone: data.phone,
        priority: data.priority,
        preferredDays: data.days,
        preferredPeriods: data.periods,
        status: "waiting",
      });
      toast.success("Paciente adicionado à lista de espera.");
    }
    fetchWaitlist();
    setIsModalOpen(false);
    setEditingEntry(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-50 text-red-700 border-red-100";
      case "high":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "Urgente";
      case "high":
        return "Alta";
      default:
        return "Normal";
    }
  };

  const _exportToPDF = async () => {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();
    doc.text("Lista de Espera", 14, 15);

    const tableData = entries.map((e) => [
      e.patientName,
      getPriorityLabel(e.priority),
      e.preferredDays.join(", "),
      new Date(e.createdAt).toLocaleDateString("pt-BR"),
      e.status === "offered" ? "Oferta Enviada" : "Aguardando",
    ]);

    autoTable(doc, {
      head: [["Paciente", "Prioridade", "Dias Preferidos", "Inscrição", "Status"]],
      body: tableData,
      startY: 20,
    });

    doc.save("lista_de_espera.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const _exportToExcel = async () => {
    const XLSX = await import("xlsx");
    const worksheet = XLSX.utils.json_to_sheet(
      entries.map((e) => ({
        Paciente: e.patientName,
        Telefone: e.phone || "",
        Prioridade: getPriorityLabel(e.priority),
        "Dias Preferidos": e.preferredDays.join(", "),
        Períodos: e.preferredPeriods.join(", "),
        "Data Inscrição": new Date(e.createdAt).toLocaleDateString("pt-BR"),
        Status: e.status === "offered" ? "Oferta Enviada" : "Aguardando",
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "ListaEspera");
    XLSX.writeFile(workbook, "lista_de_espera.xlsx");
    toast.success("Excel exportado com sucesso!");
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-400">Carregando lista de espera...</div>;
  }

  if (indexError) {
    return (
      <div className="p-12 text-center space-y-3">
        <div className="text-amber-500 font-bold">Índice do banco de dados sendo construído</div>
        <p className="text-slate-500 text-sm">
          Aguarde alguns minutos e tente novamente. Isso ocorre uma única vez após a configuração
          inicial.
        </p>
        <button
          onClick={fetchWaitlist}
          className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardListIcon className="w-6 h-6 text-primary" />
            Lista de Espera
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Gerencie pacientes aguardando horários disponíveis.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingEntry(null);
            onNewEntry ? onNewEntry() : setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition-colors shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          Adicionar Paciente
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Paciente</th>
                <th className="px-6 py-4">Prioridade</th>
                <th className="px-6 py-4">Preferências</th>
                <th className="px-6 py-4">Data Inscrição</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-slate-900">{entry.patientName}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getPriorityColor(entry.priority)} flex items-center w-fit gap-1`}
                    >
                      {entry.priority === "urgent" && <AlertCircleIcon className="w-3 h-3" />}
                      {getPriorityLabel(entry.priority)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex flex-col gap-1">
                      <div className="flex gap-1">
                        {entry.preferredDays.map((d) => (
                          <span
                            key={d}
                            className="bg-slate-100 px-1.5 rounded text-[10px] font-bold text-slate-500"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs">{entry.preferredPeriods.join(", ")}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(entry.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-6 py-4">
                    {entry.status === "offered" ? (
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                        Oferta Enviada
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                        Aguardando
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOfferSlot(entry)}
                        className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold text-xs bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors border border-emerald-100"
                      >
                        <MessageCircleIcon className="w-3.5 h-3.5" /> Oferecer Horário
                      </button>
                      <button
                        onClick={() => handleEdit(entry)}
                        className="text-slate-400 hover:text-amber-500 p-1.5 rounded hover:bg-amber-50 transition-colors"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-slate-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-colors"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {entries.map((entry) => (
            <div key={entry.id} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <span className="font-medium text-slate-900">{entry.patientName}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityColor(entry.priority)} flex items-center gap-1`}
                >
                  {entry.priority === "urgent" && <AlertCircleIcon className="w-3 h-3" />}
                  {getPriorityLabel(entry.priority)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-600 mb-3">
                <div className="flex flex-col gap-1">
                  <div className="flex gap-1">
                    {entry.preferredDays.map((d) => (
                      <span
                        key={d}
                        className="bg-slate-100 px-1.5 rounded text-[10px] font-bold text-slate-500"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs">{entry.preferredPeriods.join(", ")}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 mb-1">
                    {new Date(entry.createdAt).toLocaleDateString("pt-BR")}
                  </div>
                  {entry.status === "offered" ? (
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      Oferta Enviada
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      Aguardando
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => handleOfferSlot(entry)}
                  className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-3 py-1.5 rounded-lg"
                >
                  <MessageCircleIcon className="w-3.5 h-3.5" /> Oferecer Horário
                </button>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(entry)}
                    className="text-slate-400 hover:text-amber-500 p-1.5 rounded hover:bg-amber-50 transition-colors"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="text-slate-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {entries.length === 0 && (
          <div className="p-8 text-center text-slate-500">A lista de espera está vazia.</div>
        )}
      </div>

      <NewWaitlistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingEntry}
      />

      {/* Mini Modal: Confirm Slot Offer */}
      {offeringSlot && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <MessageCircleIcon className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Oferecer Horário</h3>
              <p className="text-xs text-slate-500 mt-1">
                Confirmar envio de convite via WhatsApp para{" "}
                <strong>{offeringSlot.entry.patientName}</strong>.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Dia Sugerido
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    value={offeringSlot.day}
                    onChange={(e) => setOfferingSlot({ ...offeringSlot, day: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Horário
                  </label>
                  <input
                    type="time"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    value={offeringSlot.time}
                    onChange={(e) => setOfferingSlot({ ...offeringSlot, time: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="bg-slate-50 p-4 flex gap-3">
              <button
                onClick={() => setOfferingSlot(null)}
                className="flex-1 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmOfferSlot}
                className="flex-1 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
              >
                Enviar WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Waitlist;
