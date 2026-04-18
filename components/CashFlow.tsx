"use client";

import {
  DownloadIcon,
  Edit2Icon,
  FileTextIcon as FilePdfIcon,
  SearchIcon,
  TrashIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import { exportToExcel, exportToPDF } from "../services/exportService";
import { PlusIcon, TrendingUpIcon } from "./Icons";
import NewTransactionModal from "./NewTransactionModal";

interface CashFlowEntry {
  id: string;
  date: string;
  desc: string;
  in: number;
  out: number;
  balance: number;
  category: string;
  patientId?: string;
  patientName?: string;
}

const CashFlow = () => {
  const { profile } = useAuth();
  const [entries, setEntries] = useState<CashFlowEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    if (!profile?.clinicId) return;

    setLoading(true);
    const unsubscribe = api.transactions.subscribe(profile.clinicId, (data) => {
      setEntries(data);
      setLoading(false);
    });

    api.patients.list(profile.clinicId).then(setPatients).catch(console.error);

    return () => unsubscribe();
  }, [profile?.clinicId]);

  // CRUD State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const predefinedCategories = [
      "Receita",
      "Despesa Fixa",
      "Despesa Variável",
      "Impostos",
      "Folha de Pagamento",
    ];
    const cats = new Set(predefinedCategories);
    entries.forEach((e) => {
      if (e.category) cats.add(e.category);
    });
    return Array.from(cats);
  }, [entries]);

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredEntries = useMemo(() => {
    return entries
      .filter((e) => {
        const matchesSearch =
          e.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType =
          typeFilter === "all" ||
          (typeFilter === "in" && e.in > 0) ||
          (typeFilter === "out" && e.out > 0);
        return matchesSearch && matchesType;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries, searchTerm, typeFilter]);

  const entriesWithBalance = useMemo(() => {
    let currentBalance = 15000;
    const sorted = [...filteredEntries].reverse();
    return sorted
      .map((e) => {
        currentBalance = currentBalance + e.in - e.out;
        return { ...e, balance: currentBalance };
      })
      .reverse();
  }, [filteredEntries]);

  const handleOpenModal = (entry?: CashFlowEntry) => {
    if (entry) {
      setEditingId(entry.id);
    } else {
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleSave = async (data: any) => {
    if (editingId) {
      await api.transactions.update(editingId, data);
      toast.success("Lançamento atualizado!");
    } else {
      await api.transactions.create(profile.clinicId!, data);
      toast.success("Novo lançamento adicionado!");
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Excluir este lançamento?")) {
      await api.transactions.delete(id);
      toast.success("Lançamento excluído!");
    }
  };

  const handleExportPDF = () => {
    const columns = [
      { header: "Data", dataKey: "dateFormatted" },
      { header: "Descrição", dataKey: "desc" },
      { header: "Categoria", dataKey: "category" },
      { header: "Entradas", dataKey: "inFormatted" },
      { header: "Saídas", dataKey: "outFormatted" },
      { header: "Saldo", dataKey: "balanceFormatted" },
    ];

    const data = entriesWithBalance.map((e) => ({
      ...e,
      dateFormatted: new Date(e.date).toLocaleDateString("pt-BR"),
      inFormatted: e.in > 0 ? `+ R$ ${e.in.toFixed(2)}` : "-",
      outFormatted: e.out > 0 ? `- R$ ${e.out.toFixed(2)}` : "-",
      balanceFormatted: `R$ ${e.balance.toFixed(2)}`,
    }));

    exportToPDF("Relatório de Fluxo de Caixa", columns, data, "fluxo_caixa_fisioflow");
    toast.success("PDF exportado com sucesso!");
  };

  const handleExportExcel = () => {
    const data = entriesWithBalance.map((e) => ({
      Data: new Date(e.date).toLocaleDateString("pt-BR"),
      Descrição: e.desc,
      Categoria: e.category,
      Entradas: e.in,
      Saídas: e.out,
      Saldo: e.balance,
    }));
    exportToExcel(data, "Fluxo de Caixa", "fluxo_caixa_fisioflow");
    toast.success("Excel exportado com sucesso!");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUpIcon className="w-6 h-6 text-emerald-500" />
            Fluxo de Caixa Diário
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhamento detalhado de entradas e saídas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={handleExportPDF}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar PDF"
          >
            <FilePdfIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleExportExcel}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar Excel"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 shadow-sm"
          >
            <PlusIcon className="w-4 h-4" /> Novo Lançamento
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por descrição ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">Todas as Movimentações</option>
          <option value="in">Apenas Entradas</option>
          <option value="out">Apenas Saídas</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
          <h3 className="font-bold text-slate-800 text-sm">Lançamentos</h3>
          <span className="text-xs text-slate-500">{entriesWithBalance.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4 text-right text-emerald-600">Entradas</th>
                <th className="px-6 py-4 text-right text-red-600">Saídas</th>
                <th className="px-6 py-4 text-right">Saldo Acumulado</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    Carregando lançamentos...
                  </td>
                </tr>
              ) : entriesWithBalance.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    Nenhum lançamento encontrado para os filtros aplicados.
                  </td>
                </tr>
              ) : (
                entriesWithBalance.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                      {new Date(e.date).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {e.desc}
                      {e.patientName && (
                        <div className="text-xs text-slate-500 font-normal mt-0.5">
                          {e.patientName}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      <span className="bg-slate-100 px-2 py-1 rounded-md">{e.category}</span>
                    </td>
                    <td className="px-6 py-4 text-right text-emerald-600 font-medium">
                      {e.in > 0 ? `+ R$ ${e.in.toFixed(2)}` : "-"}
                    </td>
                    <td className="px-6 py-4 text-right text-red-600 font-medium">
                      {e.out > 0 ? `- R$ ${e.out.toFixed(2)}` : "-"}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-800">
                      R$ {e.balance.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenModal(e)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Edit2Icon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingId ? entries.find((e) => e.id === editingId) : null}
        patients={patients}
        availableCategories={availableCategories}
      />
    </div>
  );
};

export default CashFlow;
