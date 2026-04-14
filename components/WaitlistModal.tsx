import React, { useState, useEffect } from 'react';
import { XIcon, UsersIcon, CalendarIcon, ClockIcon } from './Icons';
import { api } from '../services/api';
import { toast } from 'sonner';

interface WaitlistModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: { date?: string; time?: string; patientName?: string };
}

export default function WaitlistModal({ isOpen, onClose, initialData }: WaitlistModalProps) {
    const [patientName, setPatientName] = useState(initialData?.patientName || '');
    const [date, setDate] = useState(initialData?.date || '');
    const [time, setTime] = useState(initialData?.time || '');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Update state when initialData changes
    useEffect(() => {
        if (isOpen && initialData) {
            if (initialData.patientName) setPatientName(initialData.patientName);
            if (initialData.date) setDate(initialData.date);
            if (initialData.time) setTime(initialData.time);
        } else if (!isOpen) {
            setPatientName('');
            setDate('');
            setTime('');
            setNotes('');
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.waitlist.create({
                patientName,
                priority: 'normal',
                preferredDays: [new Date(date).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')],
                preferredPeriods: [time ? time : 'Qualquer horário'],
                status: 'waiting'
            });
            toast.success('Paciente adicionado à lista de espera!');
            onClose();
        } catch (error) {
            toast.error('Erro ao adicionar à lista de espera');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-amber-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                            <UsersIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Adicionar à Lista de Espera</h2>
                            <p className="text-slate-500 text-sm">Paciente aguardando desistência</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        <XIcon className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Paciente</label>
                        <input 
                            type="text" 
                            required
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                            placeholder="Nome do paciente"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Data Desejada</label>
                            <div className="relative">
                                <CalendarIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                                <input 
                                    type="date" 
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Horário (Opcional)</label>
                            <div className="relative">
                                <ClockIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                                <input 
                                    type="time" 
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Observações</label>
                        <textarea 
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Ex: Prefere período da manhã"
                            rows={3}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none text-sm"
                        ></textarea>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors shadow-sm disabled:opacity-50"
                        >
                            {isSubmitting ? 'Adicionando...' : 'Adicionar à Lista'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
