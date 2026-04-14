'use client';

import React from 'react';
import { CalendarIcon, PlusIcon, ChevronLeftIcon, ChevronRightIcon, UsersIcon, CheckCircleIcon, AlertCircleIcon } from './Icons';
import { Appointment } from '../types';

interface MobileAgendaProps {
    appointments: Appointment[];
    filterDate: string;
    setFilterDate: (date: string) => void;
    onNewAppointment: (time?: string) => void;
    onEditAppointment: (appointment: Appointment) => void;
}

const STATUS_COLORS: Record<string, string> = {
    scheduled: 'bg-blue-100 text-blue-700 border-blue-200',
    confirmed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    completed: 'bg-slate-100 text-slate-700 border-slate-200',
    cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
    no_show: 'bg-orange-100 text-orange-700 border-orange-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    evaluation: 'bg-purple-100 text-purple-700 border-purple-200',
};

const STATUS_LABELS: Record<string, string> = {
    scheduled: 'Agendado',
    confirmed: 'Confirmado',
    completed: 'Realizado',
    cancelled: 'Cancelado',
    no_show: 'No-Show',
    pending: 'Pendente',
    evaluation: 'Avaliação',
};

export default function MobileAgenda({ appointments, filterDate, setFilterDate, onNewAppointment, onEditAppointment }: MobileAgendaProps) {
    const changeDay = (days: number) => {
        const current = new Date(filterDate + 'T12:00:00'); 
        current.setDate(current.getDate() + days);
        setFilterDate(current.toISOString().split('T')[0]);
    };

    const dailyAppointments = appointments
        .filter(a => a.startTime.startsWith(filterDate))
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const formattedDate = new Date(filterDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

    // Generate 30-min time slots from 07:00 to 20:00
    const timeSlots: string[] = [];
    for (let h = 7; h <= 20; h++) {
        timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
        timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
    }

    // Group appointments by time slot
    const appointmentsByTime: Record<string, Appointment[]> = {};
    timeSlots.forEach(slot => appointmentsByTime[slot] = []);

    dailyAppointments.forEach(apt => {
        const time = new Date(apt.startTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        // Find closest slot or exact slot
        const [h, m] = time.split(':').map(Number);
        const slotM = m >= 30 ? '30' : '00';
        const slotKey = `${h.toString().padStart(2, '0')}:${slotM}`;
        
        if (!appointmentsByTime[slotKey]) appointmentsByTime[slotKey] = [];
        appointmentsByTime[slotKey].push(apt);
    });

    return (
        <div className="p-4 space-y-4 animate-in fade-in duration-500">
            {/* Date Navigation */}
            <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <button onClick={() => changeDay(-1)} className="p-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl">
                    <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-center">
                    <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">{formattedDate}</span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{dailyAppointments.length} agendamentos</span>
                </div>
                <button onClick={() => changeDay(1)} className="p-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl">
                    <ChevronRightIcon className="w-6 h-6" />
                </button>
            </div>

            {/* Appointments Grid */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                {timeSlots.map(slot => {
                    const slotAppointments = appointmentsByTime[slot] || [];
                    
                    return (
                        <div key={slot} className="flex border-b border-slate-100 dark:border-slate-700 last:border-0 min-h-[60px]">
                            {/* Time Column */}
                            <div className="w-14 shrink-0 py-3 pr-2 text-right border-r border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{slot}</span>
                            </div>
                            
                            {/* Content Column */}
                            <div className="flex-1 flex p-1 gap-1 relative">
                                {slotAppointments.length > 0 ? (
                                    slotAppointments.map(apt => (
                                        <div 
                                            key={apt.id}
                                            onClick={(e) => { e.stopPropagation(); onEditAppointment(apt); }}
                                            className={`flex-1 rounded-xl p-2 border shadow-sm ${STATUS_COLORS[apt.status] || STATUS_COLORS.scheduled} overflow-hidden active:scale-95 transition-transform`}
                                        >
                                            <p className="text-[11px] font-bold truncate leading-tight mb-0.5">{apt.patientName}</p>
                                            <p className="text-[9px] opacity-80 truncate leading-tight">{apt.type}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div 
                                        className="flex-1 h-full flex items-center justify-center opacity-0 hover:opacity-100 active:opacity-100 transition-opacity bg-slate-50 dark:bg-slate-800/50 rounded-xl cursor-pointer"
                                        onClick={() => onNewAppointment(slot)}
                                    >
                                        <PlusIcon className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Floating Action Button */}
            <button 
                onClick={() => onNewAppointment()}
                className="fixed bottom-24 right-4 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-600/30 flex items-center justify-center active:scale-90 transition-transform z-40"
            >
                <PlusIcon className="w-6 h-6" />
            </button>
            
            {/* Spacer for bottom nav */}
            <div className="h-20"></div>
        </div>
    );
}
