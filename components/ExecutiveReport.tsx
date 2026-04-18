"use client";

import type React from "react";
import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { generateExecutiveAnalysis } from "../app/actions/ai";
import { useRouter } from "../hooks/useRouter";
import type { ExecutiveReportData } from "../types";
import {
  ActivityIcon,
  AlertCircleIcon,
  ArrowUpRightIcon,
  BarChartIcon,
  DollarSignIcon,
  PrinterIcon,
  SparklesIcon,
  TargetIcon,
  UsersIcon,
  WalletIcon,
} from "./Icons";

interface ExecutiveReportProps {
  initialData: ExecutiveReportData;
  currentPeriod: string;
}

const SOURCE_DATA = [
  { name: "Instagram", value: 45, color: "#f87171" },
  { name: "Indicação", value: 30, color: "#10b981" },
  { name: "Google Ads", value: 20, color: "#0ea5e9" },
  { name: "Outros", value: 5, color: "#94a3b8" },
];

const ExecutiveReport: React.FC<ExecutiveReportProps> = ({ initialData, currentPeriod }) => {
  const _router = useRouter();
  const [analyzing, setAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  if (!initialData?.financial) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const netMargin =
    initialData.financial.totalRevenue > 0
      ? (initialData.financial.netIncome / initialData.financial.totalRevenue) * 100
      : 0;

  const radarData = [
    { subject: "Financeiro", A: initialData.healthScore.dimensions.financial, fullMark: 100 },
    { subject: "Clínico", A: initialData.healthScore.dimensions.clinical, fullMark: 100 },
    { subject: "Operacional", A: initialData.healthScore.dimensions.operational, fullMark: 100 },
    { subject: "Mkt/Vendas", A: initialData.healthScore.dimensions.marketing, fullMark: 100 },
    { subject: "NPS", A: initialData.healthScore.dimensions.satisfaction, fullMark: 100 },
  ];

  const generateAiAnalysis = async () => {
    setAnalyzing(true);
    try {
      const contextData = {
        periodo: currentPeriod,
        financeiro: {
          receita: initialData.financial.totalRevenue,
          despesa: initialData.financial.totalExpenses,
          lucro: initialData.financial.netIncome,
        },
        projecoes: initialData.projections,
        saude: initialData.healthScore.score,
        sucessoClinico: initialData.clinical.treatmentSuccessRate,
        riscoChurn: initialData.marketing.churnRate,
      };

      const result = await generateExecutiveAnalysis(contextData);
      setAiReport(result.text || "Análise concluída.");
    } catch (_error) {
      toast.error("Erro ao gerar análise de IA");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 p-6 md:p-8 max-w-[1600px] mx-auto animate-in fade-in duration-700">
      {/* Header Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
            <div className="p-2.5 bg-slate-900 rounded-2xl text-white shadow-xl">
              <BarChartIcon className="w-6 h-6" />
            </div>
            Executive Dashboard
          </h1>
          <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-[0.2em] ml-1">
            Consolidação: {initialData.date} • {currentPeriod === "week" ? "Semanal" : "Mensal"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={generateAiAnalysis}
            disabled={analyzing}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-purple-700 transition-all shadow-lg shadow-purple-200 disabled:opacity-70"
          >
            {analyzing ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <SparklesIcon className="w-4 h-4" />
            )}
            {analyzing ? "Sincronizando IA..." : "Análise Pro"}
          </button>
          <button className="p-2.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
            <PrinterIcon className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* AI Insights Board */}
      {aiReport && (
        <div className="bg-gradient-to-br from-purple-50 via-white to-indigo-50 rounded-[40px] border border-purple-100 p-8 relative overflow-hidden shadow-sm animate-in slide-in-from-top-4">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-600 rounded-xl text-white shadow-lg">
                <SparklesIcon className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Relatório Estratégico IA
              </h3>
            </div>
            <div className="prose prose-purple prose-sm max-w-none text-slate-600 font-medium leading-relaxed">
              <div
                dangerouslySetInnerHTML={{
                  __html: aiReport.replace(
                    /\*\*(.*?)\*\*/g,
                    '<strong class="text-purple-900 font-black">$1</strong>'
                  ),
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Receita Líquida",
            val: `R$ ${(initialData.financial.totalRevenue / 1000).toFixed(1)}k`,
            growth: "+8.2%",
            icon: WalletIcon,
            color: "text-emerald-600",
            bg: "bg-emerald-500/10",
          },
          {
            label: "Margem Líquida",
            val: `${netMargin.toFixed(1)}%`,
            growth: "+1.5%",
            icon: DollarSignIcon,
            color: "text-indigo-600",
            bg: "bg-indigo-500/10",
          },
          {
            label: "Health Score",
            val: initialData.healthScore.score,
            growth: "Stable",
            icon: TargetIcon,
            color: "text-amber-600",
            bg: "bg-amber-500/10",
          },
          {
            label: "Novos Leads",
            val: "48",
            growth: "+22%",
            icon: UsersIcon,
            color: "text-blue-600",
            bg: "bg-blue-500/10",
          },
        ].map((kpi, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative"
          >
            <div
              className={`absolute -right-4 -top-4 w-20 h-24 ${kpi.bg} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity`}
            ></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {kpi.label}
                </p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">{kpi.val}</h3>
              </div>
              <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}>
                <kpi.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-tight text-emerald-600 relative z-10">
              <ArrowUpRightIcon className="w-3 h-3" /> {kpi.growth}{" "}
              <span className="text-slate-300 font-bold ml-1 tracking-normal">vs mês anterior</span>
            </div>
          </div>
        ))}
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Evolution Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Performance Financeira
              </h3>
              <p className="text-xs text-slate-400 font-bold mt-1 uppercase">
                Faturamento vs Custos
              </p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase">
                <div className="w-2.5 h-2.5 rounded-full bg-primary"></div> Receita
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div> Custos
              </div>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={initialData.financial.chartData}>
                <CartesianGrid stroke="#f8fafc" vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }}
                  tickFormatter={(v) => `R$${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "24px",
                    border: "none",
                    boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Receita"
                  barSize={32}
                  fill="#0ea5e9"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Despesa"
                  barSize={32}
                  fill="#f43f5e"
                  radius={[8, 8, 0, 0]}
                />
                <Line
                  type="monotone"
                  dataKey="margin"
                  name="Margem"
                  stroke="#8b5cf6"
                  strokeWidth={4}
                  dot={{ r: 4, strokeWidth: 3, fill: "#fff" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar 360 */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-2">
            Radar de Saúde 360º
          </h3>
          <p className="text-xs text-slate-400 font-bold mb-8 uppercase">Equilíbrio Operacional</p>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#64748b", fontSize: 10, fontWeight: 800 }}
                />
                <Radar
                  name="Score"
                  dataKey="A"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fill="#6366f1"
                  fillOpacity={0.1}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Source Analysis (New) */}
        <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-xl relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000"></div>
          <h3 className="text-sm font-black uppercase tracking-widest mb-2">Origem de Pacientes</h3>
          <p className="text-xs text-slate-400 font-bold mb-6 uppercase">Canais de Aquisição</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SOURCE_DATA}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {SOURCE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "none", borderRadius: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            {SOURCE_DATA.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }}></div>
                <span className="text-[10px] font-black uppercase tracking-tighter">{s.name}</span>
                <span className="text-[10px] text-slate-500 font-bold">{s.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Churn & Loyalty */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-rose-500" />
                Retenção & Churn
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="p-5 bg-rose-50 rounded-[24px] border border-rose-100">
                <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">
                  Taxa de Churn
                </p>
                <h4 className="text-2xl font-black text-rose-700">
                  {initialData.marketing.churnRate}%
                </h4>
                <div className="mt-2 text-[10px] font-bold text-rose-600 bg-white/50 px-2 py-1 rounded-lg w-fit">
                  Meta Saudável: &lt; 5%
                </div>
              </div>
              <div className="p-5 bg-emerald-50 rounded-[24px] border border-emerald-100">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">
                  Sucesso Clínico (Alta)
                </p>
                <h4 className="text-2xl font-black text-emerald-700">
                  {initialData.clinical.treatmentSuccessRate}%
                </h4>
                <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-white/50 px-2 py-1 rounded-lg w-fit">
                  Meta Clínica: 85%
                </div>
              </div>
            </div>
            <div className="bg-slate-50 rounded-[32px] p-6 border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircleIcon className="w-4 h-4 text-amber-500" />
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  Alerta de Fidelidade
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                A taxa de No-Show está em <b>{(initialData.kpis.noShowRate * 100).toFixed(1)}%</b>.
                Aumentar a frequência de confirmações via WhatsApp pode elevar o faturamento em 12%
                no próximo ciclo.
              </p>
              <button className="mt-6 w-full py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
                Ver Lista de Pacientes em Risco
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveReport;
