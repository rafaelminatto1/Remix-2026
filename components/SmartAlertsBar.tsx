"use client";

import type React from "react";
import { useState } from "react";
import {
  AlertTriangleIcon,
  BellIcon,
  CakeIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  WalletIcon,
  XIcon,
} from "./Icons";

interface SmartAlert {
  id: string;
  type:
    | "unregistered_evolution"
    | "birthday"
    | "overdue_payment"
    | "unconfirmed_appointment"
    | "package_expiring";
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  action?: string;
  actionRoute?: string;
  count?: number;
}

// Simulated real-time alerts — in production, built from Firestore data
const MOCK_ALERTS: SmartAlert[] = [
  {
    id: "1",
    type: "unregistered_evolution",
    severity: "critical",
    title: "3 sessões sem evolução registrada",
    description: "Carla Pereira, Marcos Souza e + 1 tiveram consultas hoje sem SOAP.",
    action: "Registrar Agora",
    actionRoute: "patients",
    count: 3,
  },
  {
    id: "2",
    type: "unconfirmed_appointment",
    severity: "warning",
    title: "5 consultas amanhã não confirmadas",
    description: "Envie lembretes automáticos para reduzir faltas.",
    action: "Confirmar",
    actionRoute: "agenda",
    count: 5,
  },
  {
    id: "3",
    type: "birthday",
    severity: "info",
    title: "2 aniversariantes hoje 🎂",
    description: "Ana Costa e Pedro Lima fazem aniversário. Envie uma mensagem!",
    action: "Parabenizar",
    actionRoute: "patients",
    count: 2,
  },
  {
    id: "4",
    type: "overdue_payment",
    severity: "warning",
    title: "R$ 1.240 em pagamentos vencidos",
    description: "3 pacientes com faturas em atraso há mais de 7 dias.",
    action: "Ver Cobrança",
    actionRoute: "financial",
    count: 3,
  },
  {
    id: "5",
    type: "package_expiring",
    severity: "info",
    title: "2 pacotes expiram esta semana",
    description: "Fernanda e João têm sessões que vencem em até 3 dias.",
    action: "Renovar",
    actionRoute: "packages",
  },
];

const severityConfig = {
  critical: {
    bg: "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800",
    icon: "text-red-600",
    badge: "bg-red-600",
    dot: "bg-red-500",
  },
  warning: {
    bg: "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800",
    icon: "text-amber-600",
    badge: "bg-amber-500",
    dot: "bg-amber-500",
  },
  info: {
    bg: "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800",
    icon: "text-blue-600",
    badge: "bg-blue-600",
    dot: "bg-blue-400",
  },
};

const _typeIcons: Record<SmartAlert["type"], React.ReactNode> = {
  unregistered_evolution: <ClipboardListIcon className="w-4 h-4" />,
  birthday: <CakeIcon className="w-4 h-4" />,
  overdue_payment: <WalletIcon className="w-4 h-4" />,
  unconfirmed_appointment: <CalendarIcon className="w-4 h-4" />,
  package_expiring: <AlertTriangleIcon className="w-4 h-4" />,
};

interface SmartAlertsBarProps {
  onNavigate?: (route: string) => void;
}

export default function SmartAlertsBar({ onNavigate }: SmartAlertsBarProps) {
  const [alerts, _setAlerts] = useState<SmartAlert[]>(MOCK_ALERTS);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleAlerts = alerts.filter((a) => !dismissedIds.has(a.id));
  const criticalCount = visibleAlerts.filter((a) => a.severity === "critical").length;

  if (visibleAlerts.length === 0) return null;

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissedIds((prev) => new Set([...prev, id]));
  };

  const displayAlerts = isExpanded ? visibleAlerts : visibleAlerts.slice(0, 2);

  return (
    <div className="mb-6 animate-in slide-in-from-top-2 duration-400">
      {/* Header bar */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-t-xl hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="relative">
            <BellIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            {criticalCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            Central de Alertas
          </span>
          <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded-full">
            {visibleAlerts.length}
          </span>
          {criticalCount > 0 && (
            <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded-full animate-pulse">
              {criticalCount} urgente{criticalCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <ChevronRightIcon
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
        />
      </button>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-2 bg-slate-50 dark:bg-slate-900/50 border border-t-0 border-slate-200 dark:border-slate-700 rounded-b-xl">
        {displayAlerts.map((alert) => {
          const cfg = severityConfig[alert.severity];
          return (
            <div
              key={alert.id}
              className={`relative flex items-start gap-3 p-3 rounded-lg border transition-all hover:shadow-sm ${cfg.bg}`}
            >
              {/* Dot */}
              <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {alert.title}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  {alert.description}
                </p>
                {alert.action && (
                  <button
                    onClick={() => alert.actionRoute && onNavigate?.(alert.actionRoute)}
                    className="mt-2 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    {alert.action} <ChevronRightIcon className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Dismiss */}
              <button
                onClick={(e) => handleDismiss(alert.id, e)}
                className="absolute top-2 right-2 p-0.5 text-slate-300 hover:text-slate-600 rounded transition-colors"
              >
                <XIcon className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        {/* Show more/less */}
        {visibleAlerts.length > 2 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="col-span-full text-center text-xs font-bold text-slate-500 hover:text-slate-700 py-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {isExpanded ? "▲ Mostrar menos" : `▼ Ver mais ${visibleAlerts.length - 2} alertas`}
          </button>
        )}
      </div>
    </div>
  );
}
