"use client";

import { useActionState, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteTransactionAction, saveTransactionAction } from "../app/financial/actions";
import { useAuth } from "../hooks/useAuth";
import type { Transaction } from "../types";
import {
  CalendarIcon,
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WalletIcon,
} from "./Icons";

interface FinancialManagementProps {
  initialTransactions: Transaction[];
}

export default function FinancialManagement({ initialTransactions }: FinancialManagementProps) {
  const { profile } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [periodFilter, setPeriodFilter] = useState("all");

  // React 19 useActionState for form handling
  const [_formState, formAction] = useActionState(saveTransactionAction, {
    success: false,
    message: "",
  });

  // React 19 useOptimistic for immediate UI feedback
  const [optimisticTransactions, addOptimisticTx] = useOptimistic(
    initialTransactions,
    (state, newTx: Transaction) => {
      // If it's a delete (marked by a specific status, but let's handle delete normally or with filter)
      // Here we just append for optimistic add/edit
      return [...state.filter((t) => t.id !== newTx.id), newTx];
    }
  );

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este lançamento?")) {
      const res = await deleteTransactionAction(id);
      if (res.success) {
        toast.success("Lançamento excluído com sucesso");
        // Optimistic deletion could be handled by a page refresh or better optimistic update.
        // We rely on the subscribe in the parent to update initialTransactions.
      } else {
        toast.error("Erro ao excluir lançamento");
      }
    }
  };

  const filteredTransactions = optimisticTransactions
    .filter((tx) => {
      const matchesSearch =
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase());

      let matchesPeriod = true;
      const txDate = new Date(tx.date);
      const now = new Date();

      if (periodFilter === "30days") {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        matchesPeriod = txDate >= thirtyDaysAgo;
      } else if (periodFilter === "lastMonth") {
        const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        matchesPeriod = txDate >= firstDayLastMonth && txDate <= lastDayLastMonth;
      }

      return matchesSearch && matchesPeriod;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const stats = {
    revenue: filteredTransactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0),
    expenses: filteredTransactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0),
  };
  const net = stats.revenue - stats.expenses;

  const exportToPDF = async () => {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();
    doc.text("Relatório Financeiro - Fluxo de Caixa", 14, 15);

    const tableData = filteredTransactions.map((t) => [
      new Date(t.date).toLocaleDateString("pt-BR"),
      t.description,
      t.category,
      t.type === "income" ? "Receita" : "Despesa",
      `R$ ${t.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
    ]);

    autoTable(doc, {
      head: [["Data", "Descrição", "Categoria", "Tipo", "Valor"]],
      body: tableData,
      startY: 20,
    });

    doc.save("fluxo_de_caixa_fisioflow.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const exportToExcel = async () => {
    const XLSX = await import("xlsx");
    const worksheet = XLSX.utils.json_to_sheet(
      filteredTransactions.map((t) => ({
        Data: new Date(t.date).toLocaleDateString("pt-BR"),
        Descrição: t.description,
        Categoria: t.category,
        Status: t.status === "paid" ? "Efetivado" : "Aguardando",
        Tipo: t.type === "income" ? "Receita" : "Despesa",
        Valor: t.amount,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transações");
    XLSX.writeFile(workbook, "fluxo_de_caixa_fisioflow.xlsx");
    toast.success("Excel exportado com sucesso!");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Receita Total",
            val: stats.revenue,
            color: "text-emerald-600",
            bg: "bg-emerald-500/10",
            icon: TrendingUpIcon,
          },
          {
            label: "Saídas Totais",
            val: stats.expenses,
            color: "text-rose-600",
            bg: "bg-rose-500/10",
            icon: TrendingDownIcon,
          },
          {
            label: "Lucro Líquido",
            val: net,
            color: net >= 0 ? "text-primary" : "text-rose-700",
            bg: "bg-primary/10",
            icon: WalletIcon,
          },
        ].map((card, i) => (
          <div
            key={i}
            className="glass-card p-6 rounded-3xl border border-white/40 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none relative overflow-hidden group"
          >
            <div
              className={`absolute -right-4 -top-4 w-24 h-24 ${card.bg} rounded-full blur-3xl opacity-50 group-hover:scale-150 transition-transform duration-700`}
            />
            <div className="relative z-10 flex flex-col gap-1">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-2 rounded-xl ${card.bg} ${card.color}`}>
                  <card.icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {card.label}
                </span>
              </div>
              <span className={`text-3xl font-black ${card.color}`}>
                R$ {card.val.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
              <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-slate-400">
                <CalendarIcon className="w-3 h-3" /> ATUALIZADO AGORA
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-4 rounded-3xl border border-white/60 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar transação..."
              className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-800 border-none rounded-2xl text-sm focus:ring-2 ring-primary/20 shadow-inner"
            />
          </div>
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="p-2.5 bg-white dark:bg-slate-800 border-none rounded-2xl shadow-sm text-sm font-bold text-slate-600 focus:ring-2 ring-primary/20"
          >
            <option value="all">Todo o Período</option>
            <option value="30days">Últimos 30 dias</option>
            <option value="lastMonth">Mês Passado</option>
          </select>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <button
            onClick={exportToExcel}
            title="Exportar para Excel"
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl text-sm font-bold shadow-lg hover:shadow-primary/25 transition-all active:scale-95"
          >
            <DownloadIcon className="w-4 h-4" /> XLS
          </button>
          <button
            onClick={exportToPDF}
            title="Exportar para PDF"
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl text-sm font-bold shadow-lg hover:shadow-primary/25 transition-all active:scale-95"
          >
            <DownloadIcon className="w-4 h-4" /> PDF
          </button>
          <button
            onClick={() => {
              setEditingTx(null);
              setIsModalOpen(true);
            }}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-white rounded-2xl text-sm font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all active:scale-95"
          >
            <PlusIcon className="w-4 h-4" /> Nova Transação
          </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="glass-card rounded-[32px] overflow-hidden border border-white/60 dark:border-slate-800 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400">
                  Data
                </th>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400">
                  Descrição
                </th>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400">
                  Categoria
                </th>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400">
                  Status
                </th>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400 text-right">
                  Valor
                </th>
                <th className="px-8 py-5 font-bold uppercase text-[10px] tracking-widest text-slate-400 text-right">
                  Gerenciar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-primary/5 group transition-all duration-300">
                  <td className="px-8 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {new Date(tx.date).toLocaleDateString("pt-BR")}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">
                        {new Date(tx.date).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl scale-90 ${tx.type === "income" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}
                      >
                        {tx.type === "income" ? (
                          <TrendingUpIcon className="w-4 h-4" />
                        ) : (
                          <TrendingDownIcon className="w-4 h-4" />
                        )}
                      </div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {tx.description}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-[10px] font-black uppercase">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full animate-pulse ${tx.status === "paid" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"}`}
                      />
                      <span className="font-bold text-xs capitalize">
                        {tx.status === "paid" ? "Efetivado" : "Aguardando"}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`px-8 py-4 text-right font-black text-lg ${tx.type === "income" ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {tx.type === "income" ? "+" : "-"} R${" "}
                    {tx.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-8 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-10 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditingTx(tx);
                          setIsModalOpen(true);
                        }}
                        className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-100 rounded-xl transition-all"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-10 text-center text-slate-500">
                    Nenhum lançamento encontrado para este período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Simplified Integration for demo */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden border border-white/20">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {editingTx ? "Editar Registro" : "Novo Lançamento"}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <PlusIcon className="w-6 h-6 rotate-45" />
                </button>
              </div>

              <form
                action={async (formData) => {
                  startTransition(() => {
                    // Optimistic update
                    addOptimisticTx({
                      id: editingTx ? editingTx.id : Math.random().toString(),
                      description: formData.get("description") as string,
                      amount: parseFloat(formData.get("amount") as string),
                      type: formData.get("type") as any,
                      category: formData.get("category") as string,
                      date: formData.get("date") as string,
                      status: formData.get("status") as "paid" | "pending",
                      clinicId: profile?.clinicId || "",
                    });
                  });
                  await formAction(formData);
                  setIsModalOpen(false);
                }}
                className="space-y-6"
              >
                <input type="hidden" name="clinicId" value={profile?.clinicId || ""} />
                {editingTx && <input type="hidden" name="id" value={editingTx.id} />}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                      Tipo
                    </label>
                    <select
                      name="type"
                      defaultValue={editingTx?.type || "income"}
                      className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                    >
                      <option value="income">Receita (Entrada)</option>
                      <option value="expense">Despesa (Saída)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                      Valor
                    </label>
                    <input
                      name="amount"
                      type="number"
                      step="0.01"
                      defaultValue={editingTx?.amount}
                      required
                      placeholder="0,00"
                      className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                    Descrição do Lançamento
                  </label>
                  <input
                    name="description"
                    type="text"
                    defaultValue={editingTx?.description}
                    required
                    placeholder="Ex: Pagamento Sessão Particular"
                    className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                      Categoria
                    </label>
                    <input
                      name="category"
                      type="text"
                      defaultValue={editingTx?.category || "Geral"}
                      className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                      Data
                    </label>
                    <input
                      name="date"
                      type="date"
                      defaultValue={
                        editingTx?.date.split("T")[0] || new Date().toISOString().split("T")[0]
                      }
                      className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">
                      Status
                    </label>
                    <select
                      name="status"
                      defaultValue={editingTx?.status || "pending"}
                      className="w-full px-5 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl font-bold"
                    >
                      <option value="paid">Efetivado</option>
                      <option value="pending">Aguardando</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-4 bg-primary text-white rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-primary/30 hover:shadow-primary/50 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isPending ? "PROCESSANDO..." : "CONFIRMAR LANÇAMENTO"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
