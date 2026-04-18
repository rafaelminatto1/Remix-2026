"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { generateText } from "../app/actions/ai";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import {
  BrainCircuitIcon,
  DownloadIcon,
  RefreshCwIcon,
  SparklesIcon,
  TrendingUpIcon,
} from "./Icons";

const AdvancedAnalytics = () => {
  // Mock Data for charts
  const _RETENTION_DATA = [
    { month: "Jan", new: 40, retained: 35 },
    { month: "Fev", new: 45, retained: 38 },
    { month: "Mar", new: 50, retained: 42 },
    { month: "Abr", new: 48, retained: 45 },
    { month: "Mai", new: 55, retained: 48 },
    { month: "Jun", new: 60, retained: 52 },
  ];

  const SOURCE_DATA = [
    { name: "Instagram", value: 45 },
    { name: "Google Ads", value: 25 },
    { name: "Indicação", value: 20 },
    { name: "Parceiros", value: 10 },
  ];

  const DEMOGRAPHICS_DATA = [
    { age: "18-25", male: 10, female: 15 },
    { age: "26-35", male: 25, female: 30 },
    { age: "36-45", male: 20, female: 25 },
    { age: "46-60", male: 15, female: 20 },
    { age: "60+", male: 10, female: 12 },
  ];

  const COLORS = ["#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b"];

  const { profile } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState("");
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);

  useEffect(() => {
    if (!profile?.clinicId) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const [s, p] = await Promise.all([
          api.analytics.getGlobalStats(profile.clinicId),
          api.analytics.getDemandPrediction(profile.clinicId),
        ]);
        setStats(s);
        setPrediction(p);
      } catch (_e) {
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [profile?.clinicId]);

  const handleGenerateStrategy = async () => {
    setIsGeneratingInsight(true);
    try {
      const prompt = `Aja como um CFO (Diretor Financeiro) de clínica de fisioterapia.
                Dados Atuais: LTV R$ ${stats.ltv.toFixed(2)}, CAC R$ ${stats.cac.toFixed(2)}, Churn ${stats.churnRate}%, NPS ${stats.nps}.
                Previsão Mês que vem: Receita R$ ${prediction.nextMonthRevenue}.
                Crie um plano estratégico curto (3 itens) para maximizar o lucro no próximo mês.`;

      const result = await generateText(prompt);
      const content = "text" in result && typeof result.text === "string" ? result.text : "";
      setAiInsight(content);

      if (content && profile?.clinicId) {
        await api.analytics.saveInsight(profile.clinicId, "cfo_strategy", content);
      }
    } catch (_e) {
      toast.error("Erro ao gerar estratégia.");
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  if (loading)
    return (
      <div className="p-12 text-center text-slate-400">Calculando indicadores financeiros...</div>
    );

  const displayChartData =
    stats?.chartData?.length > 0
      ? stats.chartData
      : [
          { month: "Jan", revenue: 5000, expenses: 3000 },
          { month: "Fev", revenue: 7000, expenses: 3500 },
          { month: "Mar", revenue: 6500, expenses: 4000 },
          { month: "Abr", revenue: 9000, expenses: 4500 },
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUpIcon className="w-6 h-6 text-purple-600" />
            Analytics & Inteligência
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Visão profunda sobre retenção, aquisição e perfil de pacientes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateStrategy}
            disabled={isGeneratingInsight}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
          >
            {isGeneratingInsight ? (
              <RefreshCwIcon className="w-4 h-4 animate-spin" />
            ) : (
              <BrainCircuitIcon className="w-4 h-4" />
            )}
            CFO Virtual
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all duration-200 active:scale-[0.98]">
            <DownloadIcon className="w-4 h-4" /> Exportar
          </button>
        </div>
      </div>
      {aiInsight && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 shadow-sm animate-in slide-in-from-top-4">
          <div className="flex items-center gap-2 mb-3">
            <SparklesIcon className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-indigo-900">Estratégia Recomendada pela IA</h3>
          </div>
          <div className="text-sm text-indigo-800 leading-relaxed whitespace-pre-wrap">
            {aiInsight}
          </div>
        </div>
      )}
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            LTV (Lifetime Value)
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">R$ {stats.ltv.toFixed(2)}</span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
              +5%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Média por paciente</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm bg-gradient-to-br from-white to-amber-50 hover:shadow-md transition-shadow duration-200">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">
            Previsão Próx. Mês
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">
              R$ {prediction.nextMonthRevenue.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
              <TrendingUpIcon className="w-3 h-3" /> Tendência
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Faturamento estimado</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Taxa de Churn
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">{stats.churnRate}%</span>
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-lg">
              +0.5%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Desistência mensal</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            NPS Médio
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-purple-600">{stats.nps}</span>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
              Excelente
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Net Promoter Score</p>
        </div>
      </div>
      ...
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Flow Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Fluxo de Caixa Mensal</h3>
            {stats?.chartData?.length === 0 && (
              <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-bold uppercase">
                Demonstração
              </span>
            )}
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayChartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend verticalAlign="top" align="right" iconType="circle" />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Receita"
                  stroke="#0ea5e9"
                  fillOpacity={1}
                  fill="url(#colorRev)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Despesa"
                  stroke="#ef4444"
                  fillOpacity={1}
                  fill="url(#colorExp)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Demographics Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Demografia por Faixa Etária</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMOGRAPHICS_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  dataKey="age"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                  width={50}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="female"
                  name="Mulheres"
                  fill="#f472b6"
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                />
                <Bar
                  dataKey="male"
                  name="Homens"
                  fill="#60a5fa"
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Acquisition Sources */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col md:flex-row gap-8 items-center">
          <div className="w-full md:w-1/3">
            <h3 className="font-bold text-slate-800 mb-2">Origem dos Pacientes</h3>
            <p className="text-sm text-slate-500 mb-6">
              Canais que mais convertem em agendamentos efetivos.
            </p>
            <ul className="space-y-3">
              {SOURCE_DATA.map((entry, index) => (
                <li key={index} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="text-slate-700">{entry.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{entry.value}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="w-full md:w-2/3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SOURCE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {SOURCE_DATA.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;
