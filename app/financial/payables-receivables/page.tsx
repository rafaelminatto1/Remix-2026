"use client";

import { useState } from "react";
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  FilterIcon,
  MessageCircleIcon,
  SearchIcon,
  TrendingUpIcon,
} from "../../../components/Icons";

// Mock Data
const MOCK_RECEIVABLES = [
  {
    id: "r1",
    patient: "Ana Silva",
    description: "Pacote 10 Sessões Pilates",
    amount: 1500.0,
    dueDate: "2026-04-01",
    status: "overdue",
    phone: "5511999991234",
  },
  {
    id: "r2",
    patient: "Carlos Oliveira",
    description: "Sessão Avulsa Osteopatia",
    amount: 250.0,
    dueDate: "2026-04-04",
    status: "today",
    phone: "5511988887777",
  },
  {
    id: "r3",
    patient: "Beatriz Costa",
    description: "Mensalidade RPG",
    amount: 400.0,
    dueDate: "2026-04-10",
    status: "upcoming",
    phone: "5511977776666",
  },
];

const MOCK_PAYABLES = [
  {
    id: "p1",
    supplier: "Imobiliária Centro",
    description: "Aluguel Clínica",
    amount: 4500.0,
    dueDate: "2026-04-05",
    status: "upcoming",
  },
  {
    id: "p2",
    supplier: "Enel",
    description: "Conta de Luz",
    amount: 850.0,
    dueDate: "2026-04-04",
    status: "today",
  },
  {
    id: "p3",
    supplier: "FisioMed Equipamentos",
    description: "Manutenção Ultrassom",
    amount: 350.0,
    dueDate: "2026-03-28",
    status: "overdue",
  },
];

export default function PayablesReceivablesPage() {
  const [activeTab, setActiveTab] = useState<"receivables" | "payables">("receivables");
  const [searchTerm, setSearchTerm] = useState("");

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "overdue":
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <AlertCircleIcon className="w-3 h-3" /> Atrasado
          </span>
        );
      case "today":
        return (
          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <ClockIcon className="w-3 h-3" /> Vence Hoje
          </span>
        );
      case "upcoming":
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <CalendarIcon className="w-3 h-3" /> A Vencer
          </span>
        );
      default:
        return null;
    }
  };

  const handleWhatsAppReminder = (patient: string, amount: number, phone: string) => {
    const text = `Olá ${patient}, tudo bem? Aqui é da FisioFlow. Notamos que há um pagamento pendente no valor de ${formatCurrency(amount)}. Podemos ajudar com algo?`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const filteredReceivables = MOCK_RECEIVABLES.filter((r) =>
    r.patient.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredPayables = MOCK_PAYABLES.filter((p) =>
    p.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalOverdueReceivables = MOCK_RECEIVABLES.filter((r) => r.status === "overdue").reduce(
    (acc, curr) => acc + curr.amount,
    0
  );
  const totalTodayReceivables = MOCK_RECEIVABLES.filter((r) => r.status === "today").reduce(
    (acc, curr) => acc + curr.amount,
    0
  );

  const totalOverduePayables = MOCK_PAYABLES.filter((p) => p.status === "overdue").reduce(
    (acc, curr) => acc + curr.amount,
    0
  );
  const totalTodayPayables = MOCK_PAYABLES.filter((p) => p.status === "today").reduce(
    (acc, curr) => acc + curr.amount,
    0
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUpIcon className="w-6 h-6 text-indigo-600" />
            Contas a Pagar e Receber
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Controle preditivo de inadimplência e obrigações financeiras.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("receivables")}
          className={`pb-3 text-sm font-bold transition-colors relative ${activeTab === "receivables" ? "text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          A Receber (Inadimplência)
          {activeTab === "receivables" && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>
          )}
        </button>
        <button
          onClick={() => setActiveTab("payables")}
          className={`pb-3 text-sm font-bold transition-colors relative ${activeTab === "payables" ? "text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          A Pagar (Obrigações)
          {activeTab === "payables" && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>
          )}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 shrink-0">
            <AlertCircleIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">
              Atrasado ({activeTab === "receivables" ? "A Receber" : "A Pagar"})
            </p>
            <h3 className="text-2xl font-bold text-red-600 mt-1">
              {formatCurrency(
                activeTab === "receivables" ? totalOverdueReceivables : totalOverduePayables
              )}
            </h3>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <ClockIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Vence Hoje</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">
              {formatCurrency(
                activeTab === "receivables" ? totalTodayReceivables : totalTodayPayables
              )}
            </h3>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder={
                activeTab === "receivables" ? "Buscar paciente..." : "Buscar fornecedor..."
              }
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm">
            <FilterIcon className="w-4 h-4" /> Filtros
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-white border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">
                  {activeTab === "receivables" ? "Paciente" : "Fornecedor"}
                </th>
                <th className="px-6 py-4 font-medium">Descrição</th>
                <th className="px-6 py-4 font-medium">Vencimento</th>
                <th className="px-6 py-4 font-medium">Valor</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(activeTab === "receivables" ? filteredReceivables : filteredPayables).map(
                (item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {item.patient || item.supplier}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{item.description}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(item.dueDate)}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {activeTab === "receivables" && item.status === "overdue" && (
                          <button
                            onClick={() =>
                              handleWhatsAppReminder(item.patient, item.amount, item.phone)
                            }
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Enviar Lembrete WhatsApp"
                          >
                            <MessageCircleIcon className="w-4 h-4" />
                          </button>
                        )}
                        <button className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                          <CheckCircleIcon className="w-3 h-3" /> Dar Baixa
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
              {(activeTab === "receivables" ? filteredReceivables : filteredPayables).length ===
                0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
