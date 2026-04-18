"use client";

import { useEffect, useState } from "react";
import {
  MedalIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
  TrophyIcon,
} from "../../components/Icons";
import { api } from "../../services/api";
import type { RankingEntry } from "../../types";

export default function GamificationPage() {
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await api.gamification.ranking();
      setRanking(data);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-400">Carregando ranking...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-8 rounded-2xl shadow-lg text-white flex justify-between items-center relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <TrophyIcon className="w-10 h-10 text-yellow-300" />
            Elite FisioFlow
          </h2>
          <p className="opacity-90 mt-2">Os pacientes mais engajados da clínica esta semana.</p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10">
          <TrophyIcon className="w-64 h-64" />
        </div>
      </div>

      {/* Global Missions Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            label: "Treinos Realizados",
            value: "1.240",
            icon: TrendingUpIcon,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Medalhas Entregues",
            value: "450",
            icon: MedalIcon,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Nível Médio",
            value: "12",
            icon: StarIcon,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
          {
            label: "Total de Pontos",
            value: "85k",
            icon: SparklesIcon,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4"
          >
            <div
              className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center ${stat.color}`}
            >
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ranking.slice(0, 3).map((entry, index) => (
          <div
            key={entry.patientId}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center relative overflow-hidden"
          >
            <div
              className={`absolute top-0 left-0 w-full h-1 ${index === 0 ? "bg-yellow-400" : index === 1 ? "bg-slate-400" : "bg-orange-700"}`}
            ></div>
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-2xl font-bold mb-3 border-4 border-white shadow-md">
              {index === 0 ? "👑" : index === 1 ? "🥈" : "🥉"}
            </div>
            <h3 className="font-bold text-lg text-slate-900">{entry.patientName}</h3>
            <div className="mt-2 text-3xl font-extrabold text-primary">
              {entry.points} <span className="text-sm font-normal text-slate-400">pts</span>
            </div>
            <div className="flex gap-1 mt-4">
              {entry.badges.map((b) => (
                <span key={b} className="text-xl" title="Conquista">
                  {b}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 w-16">#</th>
                <th className="px-6 py-4">Paciente</th>
                <th className="px-6 py-4">Nível</th>
                <th className="px-6 py-4">Streak (Dias)</th>
                <th className="px-6 py-4 text-right">Total Pontos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ranking.slice(3).map((entry, index) => (
                <tr key={entry.patientId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-bold text-slate-400">{index + 4}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{entry.patientName}</td>
                  <td className="px-6 py-4 text-slate-600">Nível {entry.level}</td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1 text-orange-500 font-bold bg-orange-50 w-fit px-2 py-1 rounded-full text-xs">
                      <TrendingUpIcon className="w-3 h-3" /> {entry.streak}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-primary">{entry.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {ranking.slice(3).map((entry, index) => (
            <div key={entry.patientId} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-400 text-lg">#{index + 4}</span>
                  <span className="font-medium text-slate-900">{entry.patientName}</span>
                </div>
                <span className="font-bold text-primary">{entry.points} pts</span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-600 pl-8">
                <span>Nível {entry.level}</span>
                <span className="flex items-center gap-1 text-orange-500 font-bold bg-orange-50 px-2 py-1 rounded-full text-xs">
                  <TrendingUpIcon className="w-3 h-3" /> {entry.streak} dias
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
