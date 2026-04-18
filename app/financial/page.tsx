"use client";

import { useEffect, useState } from "react";
import FinancialManagement from "../../components/FinancialManagement";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../services/api";
import type { Transaction } from "../../types";

export default function FinancialPage() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.clinicId) return;
    const unsub = api.financial.subscribe(profile.clinicId, (data: Transaction[]) => {
      setTransactions(data);
      setLoading(false);
    });
    return unsub;
  }, [profile?.clinicId]);

  if (loading) {
    return (
      <div className="p-6 md:p-10 min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
            Gestão Financeira
          </h1>
          <p className="text-slate-500 font-medium tracking-tight">
            Controle de entradas, saídas e faturamento com inteligência preditiva.
          </p>
        </header>

        <FinancialManagement initialTransactions={transactions} />
      </div>
    </div>
  );
}
