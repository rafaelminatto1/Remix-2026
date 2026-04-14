'use client';

import React from 'react';
import { UsersIcon, WalletIcon, CalendarIcon, PlusIcon, ActivityIcon, ChevronRightIcon } from './Icons';
import { KPI, Appointment } from '../types';

interface MobileDashboardProps {
    kpis: KPI[];
    appointments: Appointment[];
}

export default function MobileDashboard({ kpis, appointments }: MobileDashboardProps) {
    const todayAppointments = appointments.filter(a => a.startTime.startsWith(new Date().toISOString().split('T')[0]));

    return (
        <div className="p-4 space-y-6 animate-in fade-in duration-500">
            {/* Greeting */}
            <div className="space-y-1">
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Bom dia,</p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Dr. Ricardo 👋</h2>
            </div>

            {/* Quick Actions (Horizontal Scroll) */}
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x hide-scrollbar">
                <button className="snap-start shrink-0 flex flex-col items-center justify-center gap-2 w-24 h-24 bg-blue-600 text-white rounded-2xl shadow-md shadow-blue-600/20 active:scale-95 transition-transform">
                    <PlusIcon className="w-8 h-8" />
                    <span className="text-xs font-bold">Novo Paciente</span>
                </button>
                <button className="snap-start shrink-0 flex flex-col items-center justify-center gap-2 w-24 h-24 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 active:scale-95 transition-transform">
                    <CalendarIcon className="w-8 h-8 text-indigo-500" />
                    <span className="text-xs font-bold">Agendar</span>
                </button>
                <button className="snap-start shrink-0 flex flex-col items-center justify-center gap-2 w-24 h-24 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 active:scale-95 transition-transform">
                    <WalletIcon className="w-8 h-8 text-emerald-500" />
                    <span className="text-xs font-bold">Receber</span>
                </button>
                <button className="snap-start shrink-0 flex flex-col items-center justify-center gap-2 w-24 h-24 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 active:scale-95 transition-transform">
                    <ActivityIcon className="w-8 h-8 text-rose-500" />
                    <span className="text-xs font-bold">Evolução</span>
                </button>
            </div>

            {/* KPIs Grid */}
            <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Resumo de Hoje</h3>
                <div className="grid grid-cols-2 gap-3">
                    {kpis.slice(0, 4).map((kpi, idx) => {
                        const Icon = kpi.icon;
                        return (
                            <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-xl">
                                        <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <span className={`text-xs font-bold ${kpi.trend && kpi.trend > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {kpi.trend && kpi.trend > 0 ? '+' : ''}{kpi.trend}%
                                    </span>
                                </div>
                                <div>
                                    <h4 className="text-2xl font-black text-slate-900 dark:text-white">{kpi.value}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{kpi.title}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Next Appointments */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Próximos Atendimentos</h3>
                    <button className="text-xs font-bold text-blue-600 dark:text-blue-400">Ver todos</button>
                </div>
                <div className="space-y-3">
                    {todayAppointments.length > 0 ? (
                        todayAppointments.slice(0, 3).map(apt => {
                            const time = new Date(apt.startTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                            return (
                            <div key={apt.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 active:scale-[0.98] transition-transform">
                                <div className="flex flex-col items-center justify-center w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl shrink-0">
                                    <span className="text-sm font-bold text-blue-700 dark:text-blue-400">{time.split(':')[0]}</span>
                                    <span className="text-[10px] font-medium text-blue-500 dark:text-blue-300">{time.split(':')[1]}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{apt.patientName}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{apt.type}</p>
                                </div>
                                <ChevronRightIcon className="w-5 h-5 text-slate-400 shrink-0" />
                            </div>
                        )})
                    ) : (
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-center">
                            <CalendarIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Nenhum atendimento para hoje.</p>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Spacer for bottom nav */}
            <div className="h-4"></div>
        </div>
    );
}
