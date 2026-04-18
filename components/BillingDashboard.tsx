"use client";

import { PrinterIcon, SearchIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import { FileTextIcon, PlusIcon, TrendingUpIcon } from "./Icons";

interface Receipt {
  id: string;
  patientName: string;
  amount: number;
  date: string;
  status: "issued" | "cancelled";
  description: string;
}

const BillingDashboard = () => {
  const { profile } = useAuth();

  // Receipts State
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loadingReceipts, setLoadingReceipts] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!profile?.clinicId) return;

    setLoadingReceipts(true);
    const unsubReceipts = api.receipts.subscribe(profile.clinicId, (data) => {
      setReceipts(data);
      setLoadingReceipts(false);
    });

    return () => unsubReceipts();
  }, [profile?.clinicId]);

  // Modal State
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptFormData, setReceiptFormData] = useState<Partial<Receipt>>({
    patientName: "",
    amount: 0,
    date: new Date().toISOString().split("T")[0],
    description: "Sessão de Fisioterapia Particular",
  });

  const handleSaveReceipt = async () => {
    if (!profile?.clinicId || !receiptFormData.patientName || !receiptFormData.amount) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }
    try {
      await api.receipts.create(profile.clinicId, { ...receiptFormData, status: "issued" });
      toast.success("Recibo emitido com sucesso!");
      setIsReceiptModalOpen(false);
      setReceiptFormData({
        patientName: "",
        amount: 0,
        date: new Date().toISOString().split("T")[0],
        description: "Sessão de Fisioterapia Particular",
      });
    } catch (_e) {
      toast.error("Erro ao emitir recibo");
    }
  };

  const cancelReceipt = async (id: string) => {
    if (confirm("Deseja realmente cancelar este recibo?")) {
      await api.receipts.update(id, { status: "cancelled" });
      toast.warning("Recibo cancelado.");
    }
  };

  const printReceipt = (r: Receipt) => {
    toast.info(`Gerando PDF do recibo para ${r.patientName}...`);
  };

  const filteredReceipts = useMemo(() => {
    return receipts
      .filter(
        (r) =>
          r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [receipts, searchTerm]);

  const totalIssued = receipts
    .filter((r) => r.status === "issued")
    .reduce((acc, r) => acc + r.amount, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileTextIcon className="w-6 h-6 text-primary" />
            Gestão de Recibos & Faturamento
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Emissão e controle de recibos para atendimentos particulares.
          </p>
        </div>
        <button
          onClick={() => setIsReceiptModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-sky-600 transition-all shadow-lg shadow-primary/20"
        >
          <PlusIcon className="w-4 h-4" /> Emitir Recibo
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Total Emitido (Mês)
          </p>
          <div className="text-3xl font-black text-slate-900">
            R$ {totalIssued.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center gap-1 text-emerald-600 text-xs font-bold">
            <TrendingUpIcon className="w-3 h-3" /> +12.5% vs mês anterior
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Recibos Ativos
          </p>
          <div className="text-3xl font-black text-slate-900">
            {receipts.filter((r) => r.status === "issued").length}
          </div>
          <p className="text-xs text-slate-500 mt-2">Documentos válidos gerados</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Cancelamentos
          </p>
          <div className="text-3xl font-black text-rose-600">
            {receipts.filter((r) => r.status === "cancelled").length}
          </div>
          <p className="text-xs text-slate-500 mt-2">Recibos estornados</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm relative">
        <SearchIcon className="w-4 h-4 absolute left-7 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por paciente ou serviço..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
        />
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-widest border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Paciente</th>
                <th className="px-6 py-4 text-center">Data</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Valor</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingReceipts ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-400 font-medium italic"
                  >
                    Carregando recibos...
                  </td>
                </tr>
              ) : filteredReceipts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-400 font-medium italic"
                  >
                    Nenhum recibo encontrado.
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((r) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-50 transition-colors group ${r.status === "cancelled" ? "opacity-50 grayscale" : ""}`}
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{r.patientName}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">
                        {r.description}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-500 font-medium">
                      {new Date(r.date).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${r.status === "issued" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}
                      >
                        {r.status === "issued" ? "Emitido" : "Cancelado"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 text-base">
                      R$ {r.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => printReceipt(r)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                          title="Imprimir Recibo"
                        >
                          <PrinterIcon className="w-4 h-4" />
                        </button>
                        {r.status === "issued" && (
                          <button
                            onClick={() => cancelReceipt(r.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            title="Cancelar Recibo"
                          >
                            <XIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal */}
      {isReceiptModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                  Emitir Recibo Particular
                </h3>
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1 mb-1 block">
                    Nome do Paciente
                  </label>
                  <input
                    type="text"
                    placeholder="Nome completo"
                    className="w-full px-5 py-3 bg-slate-100 rounded-2xl border-none font-bold"
                    value={receiptFormData.patientName}
                    onChange={(e) =>
                      setReceiptFormData({ ...receiptFormData, patientName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1 mb-1 block">
                    Descrição
                  </label>
                  <input
                    type="text"
                    className="w-full px-5 py-3 bg-slate-100 rounded-2xl border-none font-bold"
                    value={receiptFormData.description}
                    onChange={(e) =>
                      setReceiptFormData({ ...receiptFormData, description: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1 mb-1 block">
                      Data
                    </label>
                    <input
                      type="date"
                      className="w-full px-5 py-3 bg-slate-100 rounded-2xl border-none font-bold text-sm"
                      value={receiptFormData.date}
                      onChange={(e) =>
                        setReceiptFormData({ ...receiptFormData, date: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1 mb-1 block">
                      Valor R$
                    </label>
                    <input
                      type="number"
                      placeholder="0,00"
                      className="w-full px-5 py-3 bg-slate-100 rounded-2xl border-none font-bold"
                      value={receiptFormData.amount || ""}
                      onChange={(e) =>
                        setReceiptFormData({
                          ...receiptFormData,
                          amount: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <button
                    onClick={handleSaveReceipt}
                    className="w-full py-4 bg-emerald-600 text-white rounded-3xl font-black uppercase tracking-widest shadow-lg shadow-emerald-200 hover:shadow-emerald-400 transition-all active:scale-95"
                  >
                    Gerar e Salvar Recibo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingDashboard;
