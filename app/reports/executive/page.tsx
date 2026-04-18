"use client";

import { useCallback, useEffect, useState } from "react";
import DateRangeFilter, { type DateRange } from "../../../components/DateRangeFilter";
import ExecutiveReport from "../../../components/ExecutiveReport";
import { HomeIcon } from "../../../components/Icons";
import { useAuth } from "../../../hooks/useAuth";
import { api } from "../../../services/api";

interface PageProps {
  searchParams: Promise<{ period?: string }>;
}

export default function ExecutiveReportPage({ searchParams }: PageProps) {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Global Filters State
  const [period, setPeriod] = useState<DateRange>("thisMonth");
  const [unitId, setUnitId] = useState<string>("all");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");

  const fetchReport = useCallback(
    async (options: any) => {
      if (!profile?.clinicId) return;

      setLoading(true);
      setError(false);
      try {
        const reportData = await api.reports.executive(profile.clinicId, options);
        setData(reportData);
      } catch (_err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [profile?.clinicId]
  );

  useEffect(() => {
    const options: any = { unitId: unitId === "all" ? undefined : unitId };

    if (period === "custom") {
      if (customStart && customEnd) {
        options.startDate = customStart;
        options.endDate = customEnd;
      } else {
        return; // Wait for dates
      }
    } else {
      options.period = period === "last30" ? "week" : "month"; // Mapping simple periods
    }

    fetchReport(options);
  }, [period, unitId, customStart, customEnd, fetchReport]);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">Consolidando dados executivos...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      {/* Global Filter Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <DateRangeFilter
                value={period}
                onChange={setPeriod}
                onCustomChange={(s, e) => {
                  setCustomStart(s);
                  setCustomEnd(e);
                }}
                customStart={customStart}
                customEnd={customEnd}
              />
            </div>
            <div className="h-6 w-px bg-slate-200 hidden md:block"></div>
            <div className="flex items-center gap-2">
              <HomeIcon className="w-4 h-4 text-slate-400" />
              <select
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                className="bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 cursor-pointer outline-none"
              >
                <option value="all">Todas as Unidades</option>
                <option value="unid_01">Matriz (Centro)</option>
                <option value="unid_02">Filial (Zona Sul)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${loading ? "bg-amber-100 text-amber-700 animate-pulse" : "bg-emerald-100 text-emerald-700"}`}
            >
              {loading ? "Atualizando..." : "Dados Sincronizados"}
            </span>
          </div>
        </div>
      </div>

      {error ? (
        <div className="p-12 text-center flex flex-col items-center justify-center animate-in fade-in">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
            <LucideAlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Falha na Geração do Relatório</h2>
          <p className="text-slate-500 max-w-md">
            Não foi possível carregar os dados para os filtros selecionados.
          </p>
          <button
            onClick={() => fetchReport({ period })}
            className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      ) : (
        <ExecutiveReport initialData={data} currentPeriod={period} />
      )}
    </div>
  );
}

function LucideAlertTriangle({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  );
}
