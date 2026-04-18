"use client";

import { useState } from "react";
import PowerUpsModal from "../../components/PowerUpsModal";
import TaskBoard from "../../components/TaskBoard";

export default function TasksPage() {
  const [isPowerUpsOpen, setIsPowerUpsOpen] = useState(false);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-slate-50">
      <div className="p-6 pb-0 flex-shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Tarefas & Projetos
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              Gerencie suas atividades, pacientes e equipe.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPowerUpsOpen(true)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm"
            >
              Automações (Power-Ups)
            </button>
            <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm">
              Nova Tarefa
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-6 pt-2 overflow-x-auto custom-scrollbar">
        <TaskBoard />
      </div>

      {isPowerUpsOpen && <PowerUpsModal onClose={() => setIsPowerUpsOpen(false)} />}
    </div>
  );
}
