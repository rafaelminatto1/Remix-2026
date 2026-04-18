"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  DownloadIcon,
  HomeIcon,
  RefreshCwIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
} from "./Icons";

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

const EXPERIMENTAL_DATA = [
  { name: "Pilates", scheduled: 12, realized: 10 },
  { name: "Fisioterapia", scheduled: 8, realized: 6 },
  { name: "RPG", scheduled: 5, realized: 4 },
  { name: "Funcional", scheduled: 10, realized: 9 },
];

const RETENTION_HISTORY = [
  { month: "Out", active: 140, churn: 2 },
  { month: "Nov", active: 145, churn: 1 },
  { month: "Dez", active: 138, churn: 5 },
  { month: "Jan", active: 150, churn: 2 },
  { month: "Fev", active: 158, churn: 3 },
  { month: "Mar", active: 165, churn: 2 },
];

const ManagerialAnalysis = () => {
  const [selectedMonth, setSelectedMonth] = useState("MAR");
  const [year, setYear] = useState(2025);
  const [unit, setUnit] = useState("all");

  // Growth Mock Data
  const growth = {
    renewals: { val: 12.5, type: "up" },
    churn: { val: 2.1, type: "down" },
    conversion: { val: 5.8, type: "up" },
  };

  const metrics = useMemo(() => {
    // Simulating data variations
    const base = selectedMonth === "MAR" ? 1 : 0.7;
    return {
      renewalsPotential: Math.round(15 * base),
      renewalsDone: Math.round(12 * base),
      cancellations: Math.round(2 * base),
      conversions: Math.round(8 * base),
      prospects: Math.round(25 * base),
      reactivated: Math.round(3 * base),
    };
  }, [selectedMonth]);

  const churnRate = ((metrics.cancellations / (metrics.renewalsPotential + 50)) * 100).toFixed(1);
  const isChurnCritical = parseFloat(churnRate) > 5;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Control Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <UsersIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              {" "}
              cockpit de Retenção{" "}
            </h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
              BI • Inteligência de Alunos & Churn
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
            <HomeIcon className="w-4 h-4 text-slate-400" />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-slate-700 focus:ring-0 outline-none"
            >
              <option value="all">Todas Unidades</option>
              <option value="m">Matriz</option>
              <option value="f">Filial</option>
            </select>
          </div>
          <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl text-white">
            <button onClick={() => setYear((y) => y - 1)} className="hover:text-primary font-black">
              ‹
            </button>
            <span className="text-sm font-black font-mono">{year}</span>
            <button onClick={() => setYear((y) => y + 1)} className="hover:text-primary font-black">
              ›
            </button>
          </div>
          <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
            <DownloadIcon className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Timeline Picker */}
      <div className="bg-white/50 backdrop-blur-md p-2 rounded-2xl border border-white/60 shadow-sm overflow-x-auto no-scrollbar">
        <div className="flex justify-between min-w-[800px] gap-1">
          {MONTHS.map((month) => (
            <button
              key={month}
              onClick={() => setSelectedMonth(month)}
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                selectedMonth === month
                  ? "bg-white text-primary shadow-lg shadow-primary/10 border border-primary/10"
                  : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
              }`}
            >
              {month}
            </button>
          ))}
        </div>
      </div>

      {/* Performance Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
            Taxa de Churn (Cancelamento)
          </p>
          <div className="flex items-end gap-3 mb-4">
            <span
              className={`text-4xl font-black ${isChurnCritical ? "text-rose-600" : "text-slate-900"}`}
            >
              {churnRate}%
            </span>
            <div
              className={`flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${growth.churn.type === "down" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
            >
              {growth.churn.type === "down" ? (
                <TrendingDownIcon className="w-3 h-3" />
              ) : (
                <TrendingUpIcon className="w-3 h-3" />
              )}
              {growth.churn.val}%
            </div>
          </div>
          {isChurnCritical && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 rounded-xl text-rose-700 text-[10px] font-bold border border-rose-100 animate-pulse">
              <AlertTriangleIcon className="w-4 h-4" /> ALERTA: TAXA ACIMA DO LIMITE
            </div>
          )}
          {!isChurnCritical && (
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
              Dentro da meta saudável (5%)
            </p>
          )}
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
            Eficiência de Conversão
          </p>
          <div className="flex items-end gap-3 mb-6">
            <span className="text-4xl font-black text-indigo-600">
              {((metrics.conversions / Math.max(1, metrics.prospects)) * 100).toFixed(0)}%
            </span>
            <div className="flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
              <TrendingUpIcon className="w-3 h-3" /> {growth.conversion.val}%
            </div>
          </div>
          <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
              style={{ width: "32%" }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
            Renovação de Planos
          </p>
          <div className="flex items-end gap-3 mb-6">
            <span className="text-4xl font-black text-emerald-600">
              {((metrics.renewalsDone / Math.max(1, metrics.renewalsPotential)) * 100).toFixed(0)}%
            </span>
            <div className="flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
              <TrendingUpIcon className="w-3 h-3" /> {growth.renewals.val}%
            </div>
          </div>
          <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
              style={{ width: "80%" }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Students History */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
            <RefreshCwIcon className="w-4 h-4 text-primary" /> Histórico de Alunos Ativos
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RETENTION_HISTORY}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 800 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 800 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorActive)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Experimental Performance */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-500" /> Aulas Experimentais
            </h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EXPERIMENTAL_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 10, fontWeight: 700 }}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{ borderRadius: "16px", border: "none" }}
                />
                <Bar
                  dataKey="realized"
                  name="Realizadas"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
                <Bar
                  dataKey="scheduled"
                  name="Faltas"
                  fill="#e2e8f0"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
            <tr>
              <th className="px-8 py-5">Categoria de Inteligência</th>
              <th className="px-8 py-5 text-center">Volume</th>
              <th className="px-8 py-5 text-center">Meta Est.</th>
              <th className="px-8 py-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {[
              {
                label: "Novas Prospecções",
                val: metrics.prospects,
                meta: 30,
                color: "text-indigo-600",
              },
              {
                label: "Conversões Ativas",
                val: metrics.conversions,
                meta: 10,
                color: "text-emerald-600",
              },
              {
                label: "Churn do Período",
                val: metrics.cancellations,
                meta: 2,
                color: "text-rose-600",
              },
              {
                label: "Reativação de Inativos",
                val: metrics.reactivated,
                meta: 5,
                color: "text-purple-600",
              },
            ].map((row, i) => (
              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-4 font-bold text-slate-700">{row.label}</td>
                <td className="px-8 py-4 text-center font-black text-slate-900">{row.val}</td>
                <td className="px-8 py-4 text-center font-medium text-slate-400">{row.meta}</td>
                <td className="px-8 py-4 text-right">
                  <span
                    className={`px-2 py-1 rounded-lg font-black uppercase text-[9px] ${row.val >= row.meta ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                  >
                    {row.val >= row.meta ? "Acima da Meta" : "Abaixo da Meta"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManagerialAnalysis;
