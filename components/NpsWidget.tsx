"use client";

import { useState } from "react";
import { SmileIcon, SparklesIcon } from "./Icons";

interface NpsSurvey {
  id: string;
  patientName: string;
  score: number; // 0-10
  comment?: string;
  date: string;
}

// Mock data — in production, fetched from Firestore `nps_responses`
const MOCK_RESPONSES: NpsSurvey[] = [
  {
    id: "1",
    patientName: "Ana Costa",
    score: 10,
    comment: "Atendimento excelente! Melhorei muito!",
    date: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "2",
    patientName: "João Lima",
    score: 9,
    comment: "Ótimo! Profissionais muito atenciosos.",
    date: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: "3",
    patientName: "Maria Fernandes",
    score: 8,
    date: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: "4",
    patientName: "Carlos R.",
    score: 10,
    comment: "Indico para todos!",
    date: new Date(Date.now() - 345600000).toISOString(),
  },
  {
    id: "5",
    patientName: "Beatriz M.",
    score: 7,
    comment: "Bom, mas o estacionamento é complicado.",
    date: new Date(Date.now() - 432000000).toISOString(),
  },
  {
    id: "6",
    patientName: "Paulo S.",
    score: 9,
    date: new Date(Date.now() - 518400000).toISOString(),
  },
  {
    id: "7",
    patientName: "Luisa A.",
    score: 10,
    comment: "Superou minhas expectativas!",
    date: new Date(Date.now() - 604800000).toISOString(),
  },
];

function calculateNPS(responses: NpsSurvey[]): number {
  if (!responses.length) return 0;
  const promoters = responses.filter((r) => r.score >= 9).length;
  const detractors = responses.filter((r) => r.score <= 6).length;
  return Math.round(((promoters - detractors) / responses.length) * 100);
}

function getNpsLabel(score: number): { label: string; color: string; emoji: string } {
  if (score >= 70) return { label: "Excelente", color: "text-emerald-600", emoji: "🌟" };
  if (score >= 50) return { label: "Bom", color: "text-blue-600", emoji: "😊" };
  if (score >= 0) return { label: "Neutro", color: "text-amber-600", emoji: "😐" };
  return { label: "Crítico", color: "text-red-600", emoji: "⚠️" };
}

export default function NpsWidget() {
  const [responses] = useState<NpsSurvey[]>(MOCK_RESPONSES);
  const [activeTab, setActiveTab] = useState<"score" | "comments">("score");

  const npsScore = calculateNPS(responses);
  const { label, color, emoji } = getNpsLabel(npsScore);

  const promoters = responses.filter((r) => r.score >= 9);
  const neutrals = responses.filter((r) => r.score >= 7 && r.score <= 8);
  const detractors = responses.filter((r) => r.score <= 6);

  const total = responses.length;
  const promoterPct = Math.round((promoters.length / total) * 100);
  const neutralPct = Math.round((neutrals.length / total) * 100);
  const detractorPct = Math.round((detractors.length / total) * 100);

  const commentsWithText = responses.filter((r) => r.comment);
  const avgScore = responses.reduce((sum, r) => sum + r.score, 0) / total;

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
            <SmileIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Net Promoter Score
              <SparklesIcon className="w-3.5 h-3.5 text-indigo-400" />
            </h3>
            <p className="text-[11px] text-slate-500">{total} avaliações · últimos 30 dias</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
          {(["score", "comments"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === tab
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                  : "text-slate-500 hover:text-slate-700 bg-transparent"
              }`}
            >
              {tab === "score" ? "Score" : "Reviews"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "score" ? (
        <>
          {/* NPS Score Display */}
          <div className="flex items-center gap-6 mb-5">
            <div className="text-center">
              <div className={`text-5xl font-black ${color} tabular-nums`}>{npsScore}</div>
              <div className="text-xs text-slate-500 mt-1">NPS</div>
            </div>
            <div className="flex-1">
              <div className={`font-bold text-sm ${color} flex items-center gap-1 mb-2`}>
                {emoji} {label}
              </div>
              <div className="text-xs text-slate-500">
                Média de satisfação:{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {avgScore.toFixed(1)}/10
                </strong>
              </div>
              {/* NPS Scale */}
              <div className="mt-3 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${detractorPct}%` }}
                  className="bg-red-400 transition-all duration-700"
                />
                <div
                  style={{ width: `${neutralPct}%` }}
                  className="bg-amber-300 transition-all duration-700"
                />
                <div
                  style={{ width: `${promoterPct}%` }}
                  className="bg-emerald-400 transition-all duration-700"
                />
              </div>
              <div className="flex justify-between text-[10px] mt-1 text-slate-400">
                <span>Detratores {detractorPct}%</span>
                <span>Neutros {neutralPct}%</span>
                <span>Promotores {promoterPct}%</span>
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Promotores",
                count: promoters.length,
                pct: promoterPct,
                color: "bg-emerald-500",
                text: "text-emerald-700",
              },
              {
                label: "Neutros",
                count: neutrals.length,
                pct: neutralPct,
                color: "bg-amber-400",
                text: "text-amber-700",
              },
              {
                label: "Detratores",
                count: detractors.length,
                pct: detractorPct,
                color: "bg-red-400",
                text: "text-red-700",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl"
              >
                <div className={`text-xl font-black ${item.text}`}>{item.count}</div>
                <div className="text-[10px] font-bold text-slate-500 mt-0.5">{item.label}</div>
                <div className="text-[10px] text-slate-400">{item.pct}%</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {commentsWithText.length === 0 && (
            <p className="text-sm text-center text-slate-400 py-6">Nenhum comentário ainda.</p>
          )}
          {commentsWithText.map((r) => (
            <div key={r.id} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <div className="flex gap-0.5 shrink-0 mt-0.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-3 rounded-sm ${i < r.score ? (r.score >= 9 ? "bg-emerald-500" : r.score >= 7 ? "bg-amber-400" : "bg-red-400") : "bg-slate-200"}`}
                  />
                ))}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {r.patientName}
                </p>
                <p className="text-[11px] text-slate-500 italic mt-0.5">"{r.comment}"</p>
              </div>
              <span
                className={`text-xs font-black shrink-0 ${r.score >= 9 ? "text-emerald-600" : r.score >= 7 ? "text-amber-600" : "text-red-600"}`}
              >
                {r.score}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
