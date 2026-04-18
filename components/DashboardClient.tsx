"use client";

import { use, useState, useTransition } from "react";
import { useRouter } from "../hooks/useRouter";
import type { KPI } from "../types";
import {
  ActivityIcon,
  CalendarIcon,
  ChevronRightIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
  UsersIcon,
  WalletIcon,
} from "./Icons";
import KPICard from "./KPICard";
import SmartAlertsBar from "./SmartAlertsBar";

interface DashboardClientProps {
  dataPromise: Promise<any>;
  insightPromise: Promise<string>;
}

export default function DashboardClient({ dataPromise, insightPromise }: DashboardClientProps) {
  const router = useRouter();
  const [_isPending, _startTransition] = useTransition();
  const initialData = use(dataPromise);
  const initialInsight = use(insightPromise);
  const [insight, _setInsight] = useState(initialInsight);

  return (
    <div className="space-y-10 max-w-[1600px] mx-auto pb-20 animate-in fade-in duration-1000">
      {/* Top Alerts Bar with Glassmorphism */}
      <div className="rounded-3xl overflow-hidden glass-card p-1">
        <SmartAlertsBar onNavigate={(route) => router.push(route)} />
      </div>

      {/* Hero Header with Premium Contrast */}
      <div className="flex flex-col xl:flex-row items-center justify-between gap-8">
        <div className="space-y-2 text-center xl:text-left">
          <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white uppercase">
            Performance <span className="text-primary">Clínica</span>.
          </h1>
          <p className="text-slate-500 font-bold tracking-tight uppercase text-xs flex items-center justify-center xl:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Monitoramento em
            Tempo Real • Abril 2026
          </p>
        </div>

        {/* AI Insight Premium Card */}
        <div className="w-full xl:w-[500px]">
          <div className="relative group perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-primary rounded-[32px] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative glass-card bg-white/70 dark:bg-slate-900/80 rounded-[32px] p-8 border border-white/50 dark:border-slate-800 shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-200">
                    <SparklesIcon className="w-5 h-5 animate-pulse" />
                  </div>
                  <h3 className="font-black text-[10px] text-indigo-900 dark:text-indigo-200 uppercase tracking-[0.2em]">
                    FisioFlow Intelligence
                  </h3>
                </div>
              </div>

              <p className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight tracking-tight">
                "{insight}"
              </p>

              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <button
                  onClick={() => router.push("reports/executive")}
                  className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:gap-2 transition-all uppercase"
                >
                  Análise Completa <ChevronRightIcon className="w-3 h-3" />
                </button>
                <span className="text-[10px] font-bold text-slate-400">VIA GEMINI 2.0 FLASH</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Section with Advanced Layout */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {initialData.kpis.map((kpi: KPI, index: number) => (
          <div key={index} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-br from-white to-transparent opacity-0 group-hover:opacity-100 transition duration-500 rounded-[30px] border border-white/40"></div>
            <KPICard
              title={kpi.title}
              value={String(kpi.value)}
              trend={kpi.trend}
              Icon={WalletIcon} // Logic for icon mapping
              className="relative glass-card rounded-[30px] p-7 border-none shadow-xl hover:translate-y-[-5px] transition-all duration-500"
            />
          </div>
        ))}
      </section>

      {/* Bottom Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Productivity Goals */}
        <div className="glass-card rounded-[40px] p-10 relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3 text-slate-900 dark:text-white uppercase tracking-tighter">
            <TargetIcon className="w-8 h-8 text-primary" />
            Metas da Unidade
          </h3>
          <div className="space-y-8">
            {[
              { label: "Faturamento Mensal", current: 85, target: 100, color: "bg-emerald-500" },
              { label: "Novos Atendimentos", current: 42, target: 60, color: "bg-primary" },
              {
                label: "Fidelização de Pacientes",
                current: 92,
                target: 95,
                color: "bg-indigo-500",
              },
            ].map((goal, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                    {goal.label}
                  </span>
                  <span className="text-lg font-black text-slate-900 dark:text-white">
                    {Math.round((goal.current / goal.target) * 100)}%
                  </span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50">
                  <div
                    className={`h-full rounded-full ${goal.color} shadow-[0_0_15px_rgba(0,0,0,0.1)] transition-all duration-1000 ease-out`}
                    style={{ width: `${(goal.current / goal.target) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions / Operational View */}
        <div className="glass-card rounded-[40px] p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-2xl font-black flex items-center gap-3 text-slate-900 dark:text-white uppercase tracking-tighter">
              <ActivityIcon className="w-8 h-8 text-rose-500" />
              Atalhos Operacionais
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: "Nova Consulta",
                  icon: CalendarIcon,
                  route: "agenda",
                  color: "bg-blue-50 text-blue-600",
                },
                {
                  label: "Escalar Equipe",
                  icon: UsersIcon,
                  route: "staff",
                  color: "bg-emerald-50 text-emerald-600",
                },
                {
                  label: "Relatórios",
                  icon: TrendingUpIcon,
                  route: "reports",
                  color: "bg-purple-50 text-purple-600",
                },
                {
                  label: "Financeiro",
                  icon: WalletIcon,
                  route: "financial",
                  color: "bg-amber-50 text-amber-600",
                },
              ].map((btn, i) => (
                <button
                  key={i}
                  onClick={() => router.push(btn.route)}
                  className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shadow-sm hover:shadow-xl group"
                >
                  <div
                    className={`p-4 rounded-2xl ${btn.color} group-hover:scale-110 transition-transform`}
                  >
                    <btn.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest">{btn.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
