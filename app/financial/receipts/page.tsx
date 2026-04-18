"use client";

import { useState } from "react";
import {
  DownloadIcon,
  FileTextIcon,
  PlusIcon,
  PrinterIcon,
  SearchIcon,
} from "../../../components/Icons";

// Mock Data
const MOCK_RECEIPTS = [
  {
    id: "REC-2026-001",
    patient: "Ana Silva",
    amount: 1500.0,
    date: "2026-04-01",
    description: "Pacote 10 Sessões Pilates",
    status: "issued",
  },
  {
    id: "REC-2026-002",
    patient: "Carlos Oliveira",
    amount: 250.0,
    date: "2026-04-02",
    description: "Sessão Avulsa Osteopatia",
    status: "issued",
  },
  {
    id: "REC-2026-003",
    patient: "Beatriz Costa",
    amount: 400.0,
    date: "2026-04-03",
    description: "Mensalidade RPG",
    status: "issued",
  },
];

export default function ReceiptsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  const handleGeneratePDF = (receiptId: string) => {
    // In a real app, this would use jsPDF or similar to generate the PDF
    alert(`Gerando PDF para o recibo ${receiptId}...`);
  };

  const filteredReceipts = MOCK_RECEIPTS.filter(
    (r) =>
      r.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileTextIcon className="w-6 h-6 text-indigo-600" />
            Emissão de Recibos e Notas
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Gere recibos para pacientes solicitarem reembolso em planos de saúde.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-bold shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          Novo Recibo
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por paciente ou número do recibo..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-white border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">Número</th>
                <th className="px-6 py-4 font-medium">Data</th>
                <th className="px-6 py-4 font-medium">Paciente</th>
                <th className="px-6 py-4 font-medium">Descrição</th>
                <th className="px-6 py-4 font-medium">Valor</th>
                <th className="px-6 py-4 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReceipts.map((receipt) => (
                <tr key={receipt.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{receipt.id}</td>
                  <td className="px-6 py-4 text-slate-600">{formatDate(receipt.date)}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{receipt.patient}</td>
                  <td className="px-6 py-4 text-slate-600">{receipt.description}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {formatCurrency(receipt.amount)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleGeneratePDF(receipt.id)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Imprimir"
                      >
                        <PrinterIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleGeneratePDF(receipt.id)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Baixar PDF"
                      >
                        <DownloadIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredReceipts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    Nenhum recibo encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Recibo (Simplificado para demonstração) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Emitir Novo Recibo</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Paciente</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="Nome do paciente"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">CPF</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="000.000.000-00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Descrição do Serviço
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  rows={3}
                  placeholder="Ex: 10 sessões de Fisioterapia Motora"
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    placeholder="0,00"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  alert("Recibo gerado com sucesso!");
                  setIsModalOpen(false);
                }}
                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Gerar Recibo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
