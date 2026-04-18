"use client";

import { Suspense } from "react";
import DashboardClient from "../components/DashboardClient";
import { useAuth } from "../hooks/useAuth";
import { dashboardInsightFlow } from "../services/aiService";
import { api } from "../services/api";

/**
 * Dashboard Page (Client Component - Vite SPA)
 */
async function getDashboardData(clinicId: string) {
  const [dashboardMetrics, financialReport, appointments, physioPerformance] = await Promise.all([
    api.reports.dashboard(clinicId),
    api.reports.financial(clinicId),
    api.appointments.list(clinicId),
    api.performance.therapists(clinicId),
  ]);

  const kpis = [
    { title: "Pacientes Ativos", value: dashboardMetrics.activePatients, trend: 4 },
    { title: "Receita Mensal", value: dashboardMetrics.monthlyRevenue, trend: 12 },
    {
      title: "Taxa de Ocupação",
      value: `${(dashboardMetrics.occupancyRate * 100).toFixed(0)}%`,
      trend: -2,
    },
    { title: "Conversão de Leads", value: `24%`, trend: 5 },
  ];

  return {
    kpis,
    financialData: financialReport.chartData,
    physioData: physioPerformance,
    appointments,
  };
}

export default function DashboardPage() {
  const { profile } = useAuth();
  const clinicId = profile?.clinicId ?? "clinic_demo_2026";

  const dataPromise = getDashboardData(clinicId);

  // Geração de Insight via Genkit Flow (Server-side) processado assincronamente
  const insightPromise = dataPromise
    .then((data) => dashboardInsightFlow({ kpis: data.kpis }))
    .then((res) => res.insight)
    .catch(() => "Foque na retenção de pacientes este mês.");

  return (
    <div className="p-6 md:p-10 min-h-screen bg-slate-50 dark:bg-slate-950">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-full text-primary font-bold animate-pulse">
            Carregando Dashboard...
          </div>
        }
      >
        <DashboardClient dataPromise={dataPromise} insightPromise={insightPromise} />
      </Suspense>
    </div>
  );
}
