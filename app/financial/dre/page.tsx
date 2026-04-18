"use client";

import React, { useState } from "react";
import {
  BarChartIcon,
  DollarSignIcon,
  DownloadIcon,
  FilterIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "../../../components/Icons";

// Mock data for DRE (fallback)
const mockDreData = {
  month: "Abril",
  year: "2026",
  receitaBruta: 45000.0,
  deducoes: 2700.0, // Impostos sobre serviço (ISS, etc)
  custosServicos: 8500.0, // Materiais, comissões
  despesasOperacionais: {
    pessoal: 12000.0,
    ocupacao: 4500.0, // Aluguel, IPTU, Condomínio
    marketing: 1500.0,
    administrativas: 2000.0,
    financeiras: 800.0, // Taxas de cartão, juros
  },
  depreciacao: 1200.0,
  impostosLucro: 1500.0, // IRPJ, CSLL
};

export default function DREPage() {
  const [selectedMonth, setSelectedMonth] = useState("04");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [dreData, setDreData] = useState(mockDreData);

  React.useEffect(() => {
    const saved = localStorage.getItem("fisioflow_cashflow");
    if (saved) {
      try {
        const entries = JSON.parse(saved);

        // Filter entries by selected month and year
        const filteredEntries = entries.filter((e: any) => {
          const date = new Date(e.date);
          return (
            (date.getMonth() + 1).toString().padStart(2, "0") === selectedMonth &&
            date.getFullYear().toString() === selectedYear
          );
        });

        // Calculate totals
        let receitaBruta = 0;
        let despesasFixas = 0;
        let despesasVariaveis = 0;

        filteredEntries.forEach((e: any) => {
          if (e.in > 0) receitaBruta += e.in;
          if (e.out > 0) {
            if (e.category.toLowerCase().includes("fixa")) {
              despesasFixas += e.out;
            } else {
              despesasVariaveis += e.out;
            }
          }
        });

        // Update DRE data based on cash flow (simplified mapping)
        if (receitaBruta > 0 || despesasFixas > 0 || despesasVariaveis > 0) {
          setDreData({
            ...mockDreData,
            receitaBruta: receitaBruta || 0,
            deducoes: receitaBruta * 0.06, // Example 6% tax
            custosServicos: despesasVariaveis,
            despesasOperacionais: {
              ...mockDreData.despesasOperacionais,
              ocupacao: despesasFixas * 0.4,
              pessoal: despesasFixas * 0.4,
              administrativas: despesasFixas * 0.2,
            },
          });
        } else {
          setDreData(mockDreData);
        }
      } catch (_e) {}
    }
  }, [selectedMonth, selectedYear]);

  // Calculations
  const receitaLiquida = dreData.receitaBruta - dreData.deducoes;
  const lucroBruto = receitaLiquida - dreData.custosServicos;

  const totalDespesasOperacionais = Object.values(dreData.despesasOperacionais).reduce(
    (a: number, b: number) => a + b,
    0
  ) as number;

  const ebitda = lucroBruto - totalDespesasOperacionais;
  const ebit = ebitda - dreData.depreciacao;
  const lucroLiquido = ebit - dreData.impostosLucro;

  const margemLiquida = dreData.receitaBruta > 0 ? (lucroLiquido / dreData.receitaBruta) * 100 : 0;
  const margemEbitda = dreData.receitaBruta > 0 ? (ebitda / dreData.receitaBruta) * 100 : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  };

  const formatPercent = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "percent",
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value / 100);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChartIcon className="w-6 h-6 text-indigo-600" />
            DRE (Demonstração do Resultado do Exercício)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Análise de performance financeira e rentabilidade da clínica.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <FilterIcon className="w-4 h-4 text-slate-400 ml-2" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer outline-none px-2 py-1"
            >
              <option value="01">Janeiro</option>
              <option value="02">Fevereiro</option>
              <option value="03">Março</option>
              <option value="04">Abril</option>
              <option value="05">Maio</option>
              <option value="06">Junho</option>
              <option value="07">Julho</option>
              <option value="08">Agosto</option>
              <option value="09">Setembro</option>
              <option value="10">Outubro</option>
              <option value="11">Novembro</option>
              <option value="12">Dezembro</option>
            </select>
            <span className="text-slate-300">/</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer outline-none px-2 py-1"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>

          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm">
            <DownloadIcon className="w-4 h-4" />
            Exportar PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Receita Bruta</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(dreData.receitaBruta)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <DollarSignIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Despesas Totais</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(totalDespesasOperacionais + dreData.custosServicos)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <TrendingDownIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Lucro Líquido</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                {formatCurrency(lucroLiquido)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <TrendingUpIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Margem Líquida</p>
              <h3 className="text-2xl font-bold text-indigo-600 mt-1">
                {formatPercent(margemLiquida)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <BarChartIcon className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* DRE Statement */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">Demonstrativo Detalhado</h2>
        </div>

        <div className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-medium">Descrição</th>
                <th className="px-6 py-3 font-medium text-right">Valor (R$)</th>
                <th className="px-6 py-3 font-medium text-right">AV (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Receita Bruta */}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4 font-bold text-slate-900">
                  1. Receita Bruta de Vendas e Serviços
                </td>
                <td className="px-6 py-4 font-bold text-slate-900 text-right">
                  {formatCurrency(dreData.receitaBruta)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-500 text-right">100,0%</td>
              </tr>

              {/* Deduções */}
              <tr>
                <td className="px-6 py-3 text-red-600 pl-10">
                  (-) Deduções e Impostos sobre Vendas
                </td>
                <td className="px-6 py-3 text-red-600 text-right">
                  {formatCurrency(-dreData.deducoes)}
                </td>
                <td className="px-6 py-3 text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0 ? (dreData.deducoes / dreData.receitaBruta) * 100 : 0
                  )}
                </td>
              </tr>

              {/* Receita Líquida */}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4 font-bold text-slate-900">2. Receita Líquida</td>
                <td className="px-6 py-4 font-bold text-slate-900 text-right">
                  {formatCurrency(receitaLiquida)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0 ? (receitaLiquida / dreData.receitaBruta) * 100 : 0
                  )}
                </td>
              </tr>

              {/* Custos */}
              <tr>
                <td className="px-6 py-3 text-red-600 pl-10">
                  (-) Custos dos Serviços Prestados (CSP)
                </td>
                <td className="px-6 py-3 text-red-600 text-right">
                  {formatCurrency(-dreData.custosServicos)}
                </td>
                <td className="px-6 py-3 text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.custosServicos / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>

              {/* Lucro Bruto */}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4 font-bold text-slate-900">
                  3. Lucro Bruto (Margem de Contribuição)
                </td>
                <td className="px-6 py-4 font-bold text-slate-900 text-right">
                  {formatCurrency(lucroBruto)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0 ? (lucroBruto / dreData.receitaBruta) * 100 : 0
                  )}
                </td>
              </tr>

              {/* Despesas Operacionais */}
              <tr>
                <td className="px-6 py-3 font-semibold text-slate-700 pl-10">
                  (-) Despesas Operacionais
                </td>
                <td className="px-6 py-3 font-semibold text-red-600 text-right">
                  {formatCurrency(-totalDespesasOperacionais)}
                </td>
                <td className="px-6 py-3 text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (totalDespesasOperacionais / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>
              <tr className="text-slate-600">
                <td className="px-6 py-2 pl-16 text-xs border-none">Despesas com Pessoal</td>
                <td className="px-6 py-2 text-xs text-right border-none">
                  {formatCurrency(-dreData.despesasOperacionais.pessoal)}
                </td>
                <td className="px-6 py-2 text-xs text-slate-400 text-right border-none">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.despesasOperacionais.pessoal / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>
              <tr className="text-slate-600">
                <td className="px-6 py-2 pl-16 text-xs border-none">Despesas de Ocupação</td>
                <td className="px-6 py-2 text-xs text-right border-none">
                  {formatCurrency(-dreData.despesasOperacionais.ocupacao)}
                </td>
                <td className="px-6 py-2 text-xs text-slate-400 text-right border-none">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.despesasOperacionais.ocupacao / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>
              <tr className="text-slate-600">
                <td className="px-6 py-2 pl-16 text-xs border-none">Despesas de Marketing</td>
                <td className="px-6 py-2 text-xs text-right border-none">
                  {formatCurrency(-dreData.despesasOperacionais.marketing)}
                </td>
                <td className="px-6 py-2 text-xs text-slate-400 text-right border-none">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.despesasOperacionais.marketing / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>
              <tr className="text-slate-600">
                <td className="px-6 py-2 pl-16 text-xs border-none">Despesas Administrativas</td>
                <td className="px-6 py-2 text-xs text-right border-none">
                  {formatCurrency(-dreData.despesasOperacionais.administrativas)}
                </td>
                <td className="px-6 py-2 text-xs text-slate-400 text-right border-none">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.despesasOperacionais.administrativas / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>
              <tr className="text-slate-600">
                <td className="px-6 py-2 pl-16 text-xs">Despesas Financeiras</td>
                <td className="px-6 py-2 text-xs text-right">
                  {formatCurrency(-dreData.despesasOperacionais.financeiras)}
                </td>
                <td className="px-6 py-2 text-xs text-slate-400 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.despesasOperacionais.financeiras / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>

              {/* EBITDA */}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4 font-bold text-slate-900">4. EBITDA (LAJIDA)</td>
                <td className="px-6 py-4 font-bold text-slate-900 text-right">
                  {formatCurrency(ebitda)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-500 text-right">
                  {formatPercent(margemEbitda)}
                </td>
              </tr>

              {/* Depreciação */}
              <tr>
                <td className="px-6 py-3 text-red-600 pl-10">(-) Depreciação e Amortização</td>
                <td className="px-6 py-3 text-red-600 text-right">
                  {formatCurrency(-dreData.depreciacao)}
                </td>
                <td className="px-6 py-3 text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.depreciacao / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>

              {/* EBIT */}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4 font-bold text-slate-900">5. Lucro Operacional (EBIT)</td>
                <td className="px-6 py-4 font-bold text-slate-900 text-right">
                  {formatCurrency(ebit)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0 ? (ebit / dreData.receitaBruta) * 100 : 0
                  )}
                </td>
              </tr>

              {/* Impostos sobre Lucro */}
              <tr>
                <td className="px-6 py-3 text-red-600 pl-10">(-) Provisão para IRPJ e CSLL</td>
                <td className="px-6 py-3 text-red-600 text-right">
                  {formatCurrency(-dreData.impostosLucro)}
                </td>
                <td className="px-6 py-3 text-slate-500 text-right">
                  {formatPercent(
                    dreData.receitaBruta > 0
                      ? (dreData.impostosLucro / dreData.receitaBruta) * 100
                      : 0
                  )}
                </td>
              </tr>

              {/* Lucro Líquido */}
              <tr className="bg-indigo-50/50 border-t-2 border-indigo-100">
                <td className="px-6 py-5 font-black text-indigo-900 text-base">
                  6. Lucro Líquido do Exercício
                </td>
                <td className="px-6 py-5 font-black text-emerald-600 text-right text-base">
                  {formatCurrency(lucroLiquido)}
                </td>
                <td className="px-6 py-5 font-black text-indigo-600 text-right text-base">
                  {formatPercent(margemLiquida)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-xs text-slate-400 text-right">
        * AV (%): Análise Vertical (representatividade de cada linha em relação à Receita Bruta).
      </div>
    </div>
  );
}
