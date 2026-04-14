'use client';

import React, { useState } from 'react';
import { useRouter } from '../../../hooks/useRouter';
import { 
    ChevronLeftIcon, 
    PlusIcon, 
    TrashIcon, 
    CopyIcon, 
    PenToolIcon,
    CalendarIcon
} from '../../../components/Icons';
import { toast } from 'sonner';

export default function AgendaSettingsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'capacity' | 'hours' | 'blocks' | 'notifications'>('capacity');

    return (
        <div className="flex flex-col h-full bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
                <button 
                    onClick={() => router.push('/agenda')}
                    className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors mb-4"
                >
                    <ChevronLeftIcon className="w-4 h-4" />
                    Voltar para Agenda
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Configurações da Agenda</h1>
                    <p className="text-slate-500 text-sm mt-1">Personalize horários, capacidade, cores e aparência da sua agenda</p>
                </div>
            </div>

            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-100 text-blue-700 p-4 mx-6 mt-6 rounded-xl flex items-start gap-3 text-sm flex-shrink-0">
                <div className="mt-0.5 font-bold">ⓘ</div>
                <div>
                    <span className="font-bold block mb-1">Impacto das configurações</span>
                    Global: capacidade, horários e bloqueios. Local: cores, aparência e presets (por usuário/dispositivo). Automação: cancelamento e notificações (persistidas para fluxos automáticos).
                </div>
            </div>

            {/* Tabs */}
            <div className="flex px-6 mt-6 border-b border-slate-200 overflow-x-auto custom-scrollbar bg-white flex-shrink-0">
                <button 
                    onClick={() => setActiveTab('capacity')}
                    className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'capacity' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Capacidade
                </button>
                <button 
                    onClick={() => setActiveTab('hours')}
                    className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'hours' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Horários
                </button>
                <button 
                    onClick={() => setActiveTab('blocks')}
                    className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'blocks' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Bloqueios
                </button>
                <button 
                    onClick={() => setActiveTab('notifications')}
                    className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'notifications' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Notificações
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto">
                    {activeTab === 'capacity' && <CapacitySettings />}
                    {activeTab === 'hours' && <HoursSettings />}
                    {activeTab === 'blocks' && <BlocksSettings />}
                    {activeTab === 'notifications' && <NotificationsSettings />}
                </div>
            </div>
        </div>
    );
}

function CapacitySettings() {
    const [capacities, setCapacities] = useState([
        { id: 1, name: 'Configuração 1: Seg, Qua, Sex · 07:00-13:00', slots: 4, color: 'bg-amber-400', bg: 'bg-amber-50', border: 'border-amber-200' },
        { id: 2, name: 'Configuração 2: Ter, Qui, Sáb · 07:00-13:00', slots: 3, color: 'bg-amber-400', bg: 'bg-amber-50', border: 'border-amber-200' },
        { id: 3, name: 'Configuração 3: Seg a Sex · 13:00-15:00', slots: 1, color: 'bg-emerald-400', bg: 'bg-emerald-50', border: 'border-emerald-200' }
    ]);

    const updateSlots = (id: number, delta: number) => {
        setCapacities(prev => prev.map(c => {
            if (c.id === id) {
                const newSlots = Math.max(1, c.slots + delta);
                return { ...c, slots: newSlots };
            }
            return c;
        }));
    };

    const removeCapacity = (id: number) => {
        if (confirm('Tem certeza que deseja remover esta configuração de capacidade?')) {
            setCapacities(prev => prev.filter(c => c.id !== id));
            toast.success('Configuração removida com sucesso');
        }
    };

    const addCapacity = () => {
        const newId = Math.max(0, ...capacities.map(c => c.id)) + 1;
        setCapacities([...capacities, {
            id: newId,
            name: `Nova Configuração ${newId} · Todos os dias`,
            slots: 1,
            color: 'bg-blue-400',
            bg: 'bg-blue-50',
            border: 'border-blue-200'
        }]);
        toast.success('Nova configuração adicionada');
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-600 p-1.5 rounded-lg">👥</span>
                    CAPACIDADE DA AGENDA
                </h3>
                <p className="text-slate-500 text-sm mt-1">Configure quantos pacientes podem ser atendidos por horário</p>
                <div className="mt-2 inline-block bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full">
                    {capacities.reduce((acc, curr) => acc + curr.slots, 0) * 8} vagas/semana estimadas
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-4 text-sm text-slate-600 flex items-start gap-3">
                <CalendarIcon className="w-5 h-5 text-blue-500 shrink-0" />
                <p>Configure diferentes capacidades para cada período do dia. Por exemplo, 3 pacientes pela manhã e 2 à tarde.</p>
            </div>

            <div className="space-y-3">
                {capacities.map(config => (
                    <div key={config.id} className={`${config.bg} border ${config.border} rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-3 h-3 rounded-full ${config.color}`}></div>
                            <span className="font-medium text-slate-700">{config.name}</span>
                            <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full hidden sm:inline-block">{config.slots} vagas</span>
                        </div>
                        <div className="flex items-center gap-6 justify-between md:justify-end">
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-slate-500 hidden sm:inline">Capacidade:</span>
                                <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
                                    <button onClick={() => updateSlots(config.id, -1)} className="px-3 py-1 text-slate-500 hover:bg-slate-50 transition-colors">-</button>
                                    <span className="px-3 py-1 font-medium text-slate-700 border-x border-slate-200 min-w-[2.5rem] text-center">{config.slots}</span>
                                    <button onClick={() => updateSlots(config.id, 1)} className="px-3 py-1 text-slate-500 hover:bg-slate-50 transition-colors">+</button>
                                </div>
                                <span className="text-sm text-slate-500 hidden sm:inline">{config.slots === 1 ? 'paciente' : 'pacientes'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <button onClick={() => toast.info('Funcionalidade de duplicar em breve')} className="p-1 hover:text-slate-600 transition-colors"><CopyIcon className="w-4 h-4" /></button>
                                <button onClick={() => toast.info('Funcionalidade de editar em breve')} className="p-1 hover:text-slate-600 transition-colors"><PenToolIcon className="w-4 h-4" /></button>
                                <button onClick={() => removeCapacity(config.id)} className="p-1 hover:text-red-500 transition-colors"><TrashIcon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    </div>
                ))}

                {capacities.length === 0 && (
                    <div className="text-center py-8 text-slate-500 bg-white border border-slate-200 rounded-xl border-dashed">
                        Nenhuma configuração de capacidade definida.
                    </div>
                )}
            </div>

            <div className="pt-4">
                <p className="text-xs text-slate-500 mb-2">Dias sem configuração:</p>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                    Domingo
                </div>
            </div>

            <button onClick={addCapacity} className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 mt-4 shadow-sm">
                <PlusIcon className="w-5 h-5" />
                Adicionar Configuração
            </button>
        </div>
    );
}

function HoursSettings() {
    const [presets, setPresets] = useState('comercial');
    const [openTime, setOpenTime] = useState(7);
    const [closeTime, setCloseTime] = useState(21);
    const [isMondayActive, setIsMondayActive] = useState(true);
    const [isSundayActive, setIsSundayActive] = useState(false);

    const applyPreset = (preset: string) => {
        setPresets(preset);
        if (preset === 'comercial') {
            setOpenTime(9); setCloseTime(18);
        } else if (preset === 'estendido') {
            setOpenTime(8); setCloseTime(20);
        } else if (preset === 'manha') {
            setOpenTime(7); setCloseTime(13);
        } else if (preset === 'tarde') {
            setOpenTime(13); setCloseTime(19);
        }
        toast.success(`Preset '${preset}' aplicado com sucesso!`);
    };

    const formatTime = (hours: number) => {
        return `${hours.toString().padStart(2, '0')}:00`;
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-600 p-1.5 rounded-lg">🕒</span>
                    HORÁRIOS DE FUNCIONAMENTO
                </h3>
                <p className="text-slate-500 text-sm mt-1">Configure os dias e horários de atendimento da clínica</p>
            </div>

            {/* Presets */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <span className="text-blue-500">⚡</span> Presets Rápidos
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button onClick={() => applyPreset('comercial')} className={`border rounded-lg p-3 text-center transition-colors ${presets === 'comercial' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary hover:bg-primary/5'}`}>
                        <div className="text-slate-600 mb-1">🏢</div>
                        <div className="font-bold text-sm text-slate-800">Comercial</div>
                        <div className="text-xs text-slate-500">9h às 18h</div>
                    </button>
                    <button onClick={() => applyPreset('estendido')} className={`border rounded-lg p-3 text-center transition-colors ${presets === 'estendido' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary hover:bg-primary/5'}`}>
                        <div className="text-slate-600 mb-1">⚡</div>
                        <div className="font-bold text-sm text-slate-800">Estendido</div>
                        <div className="text-xs text-slate-500">8h às 20h</div>
                    </button>
                    <button onClick={() => applyPreset('manha')} className={`border rounded-lg p-3 text-center transition-colors ${presets === 'manha' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary hover:bg-primary/5'}`}>
                        <div className="text-slate-600 mb-1">☀️</div>
                        <div className="font-bold text-sm text-slate-800">Manhã</div>
                        <div className="text-xs text-slate-500">7h às 13h</div>
                    </button>
                    <button onClick={() => applyPreset('tarde')} className={`border rounded-lg p-3 text-center transition-colors ${presets === 'tarde' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary hover:bg-primary/5'}`}>
                        <div className="text-slate-600 mb-1">🌙</div>
                        <div className="font-bold text-sm text-slate-800">Tarde</div>
                        <div className="text-xs text-slate-500">13h às 19h</div>
                    </button>
                </div>
            </div>

            {/* Days */}
            <div className="space-y-4">
                {/* Sunday (Closed) */}
                <div className={`bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 ${!isSundayActive ? 'opacity-60' : ''}`}>
                    <div className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${isSundayActive ? 'bg-emerald-500' : 'bg-slate-200'}`} onClick={() => setIsSundayActive(!isSundayActive)}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${isSundayActive ? 'right-1' : 'left-1'}`}></div>
                    </div>
                    <span className="font-bold text-slate-700 w-32">Domingo</span>
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full hidden sm:inline-block">Fim de semana</span>
                    <span className="text-sm text-slate-500 ml-auto flex items-center gap-2">
                        {isSundayActive ? '☀️ Aberto' : '🌙 Fechado'}
                    </span>
                </div>

                {/* Monday */}
                <div className={`${isMondayActive ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 opacity-60'} border rounded-xl p-4 transition-all`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${isMondayActive ? 'bg-emerald-500' : 'bg-slate-200'}`} onClick={() => setIsMondayActive(!isMondayActive)}>
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${isMondayActive ? 'right-1' : 'left-1'}`}></div>
                            </div>
                            <span className="font-bold text-slate-800">Segunda-feira</span>
                        </div>
                        <button onClick={() => toast.success('Horários copiados!')} className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1 transition-colors">
                            <CopyIcon className="w-4 h-4" /> <span className="hidden sm:inline">Copiar</span>
                        </button>
                    </div>
                    
                    {isMondayActive && (
                        <div className="space-y-6 px-2">
                            {/* Abertura Slider */}
                            <div className="relative">
                                <div className="flex justify-between text-xs text-slate-500 mb-2">
                                    <span className="flex items-center gap-1"><span className="text-amber-500">☀️</span> Abertura</span>
                                    <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">{formatTime(openTime)}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="6" 
                                    max="23" 
                                    value={openTime} 
                                    onChange={(e) => setOpenTime(Math.min(parseInt(e.target.value), closeTime - 1))}
                                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                    <span>06:00</span>
                                    <span>12:00</span>
                                    <span>18:00</span>
                                    <span>23:00</span>
                                </div>
                            </div>

                            {/* Fechamento Slider */}
                            <div className="relative">
                                <div className="flex justify-between text-xs text-slate-500 mb-2">
                                    <span className="flex items-center gap-1"><span className="text-blue-500">🌙</span> Fechamento</span>
                                    <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">{formatTime(closeTime)}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="6" 
                                    max="23" 
                                    value={closeTime} 
                                    onChange={(e) => setCloseTime(Math.max(parseInt(e.target.value), openTime + 1))}
                                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                    <span>06:00</span>
                                    <span>12:00</span>
                                    <span>18:00</span>
                                    <span>23:00</span>
                                </div>
                            </div>
                            <div className="mt-4 text-xs text-slate-500">
                                Total de atendimento: <span className="font-bold text-slate-700">{closeTime - openTime}.0h</span>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="text-center text-sm text-slate-500 py-4">
                    Demais dias seguem o mesmo padrão...
                </div>
            </div>
        </div>
    );
}

function BlocksSettings() {
    const [blocks, setBlocks] = useState<{id: number, title: string, duration: string, icon: string, color: string}[]>([]);

    const addBlock = (title: string, duration: string, icon: string, color: string) => {
        const newId = Date.now();
        setBlocks([...blocks, { id: newId, title, duration, icon, color }]);
        toast.success(`Bloqueio "${title}" adicionado com sucesso!`);
    };

    const removeBlock = (id: number) => {
        setBlocks(blocks.filter(b => b.id !== id));
        toast.success('Bloqueio removido.');
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="bg-red-100 text-red-600 p-1.5 rounded-lg">🚫</span>
                    BLOQUEIO DE HORÁRIOS
                </h3>
                <p className="text-slate-500 text-sm mt-1">Bloqueie períodos para férias, feriados ou indisponibilidades</p>
                <div className="mt-2 inline-block bg-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{blocks.length} ativos</div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-4 text-sm text-slate-600 flex items-start gap-3">
                <span className="text-blue-500 font-bold">ⓘ</span>
                <p>Bloqueios impedem que novos agendamentos sejam criados no período especificado.</p>
            </div>

            <div>
                <h4 className="text-sm font-bold text-slate-700 mb-3">Modelos Rápidos</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button onClick={() => addBlock('Férias', '7 dias', '🏖️', 'blue')} className="border border-slate-200 bg-white rounded-xl p-4 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors">
                        <div className="text-slate-600 mb-2 text-xl">🏖️</div>
                        <div className="font-bold text-sm text-slate-800">Férias</div>
                        <div className="text-xs text-slate-400">7 dias</div>
                    </button>
                    <button onClick={() => addBlock('Feriado', '1 dia', '🎉', 'emerald')} className="border border-slate-200 bg-white rounded-xl p-4 text-center hover:border-emerald-500 hover:bg-emerald-50 transition-colors">
                        <div className="text-slate-600 mb-2 text-xl">🎉</div>
                        <div className="font-bold text-sm text-slate-800">Feriado</div>
                        <div className="text-xs text-slate-400">1 dia</div>
                    </button>
                    <button onClick={() => addBlock('Curso', '3 dias', '🎓', 'purple')} className="border border-slate-200 bg-white rounded-xl p-4 text-center hover:border-purple-500 hover:bg-purple-50 transition-colors">
                        <div className="text-slate-600 mb-2 text-xl">🎓</div>
                        <div className="font-bold text-sm text-slate-800">Curso</div>
                        <div className="text-xs text-slate-400">3 dias</div>
                    </button>
                    <button onClick={() => addBlock('Manutenção', '1 dia', '🔧', 'amber')} className="border border-slate-200 bg-white rounded-xl p-4 text-center hover:border-amber-500 hover:bg-amber-50 transition-colors">
                        <div className="text-slate-600 mb-2 text-xl">🔧</div>
                        <div className="font-bold text-sm text-slate-800">Manutenção</div>
                        <div className="text-xs text-slate-400">1 dia</div>
                    </button>
                </div>
            </div>

            {blocks.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center bg-white/50">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <span className="text-2xl opacity-50">🚫</span>
                    </div>
                    <h4 className="text-slate-700 font-bold mb-1">Nenhum bloqueio configurado</h4>
                    <p className="text-sm text-slate-500">Clique em "Adicionar Bloqueio" ou use um dos modelos rápidos acima</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {blocks.map(block => (
                        <div key={block.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 bg-${block.color}-50 rounded-lg flex items-center justify-center text-xl`}>
                                    {block.icon}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{block.title}</h4>
                                    <p className="text-xs text-slate-500">Duração: {block.duration}</p>
                                </div>
                            </div>
                            <button onClick={() => removeBlock(block.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <button onClick={() => addBlock('Novo Bloqueio Personalizado', 'Personalizado', '📅', 'slate')} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm">
                <PlusIcon className="w-5 h-5" />
                Adicionar Bloqueio
            </button>
        </div>
    );
}

function NotificationsSettings() {
    const [settings, setSettings] = useState({
        emailConf: true,
        wppConf: true,
        rem24h: true,
        rem2h: false,
        cancel: true
    });

    const toggleSetting = (key: keyof typeof settings) => {
        setSettings(prev => {
            const newState = { ...prev, [key]: !prev[key] };
            toast.success(`Configuração ${newState[key] ? 'ativada' : 'desativada'} com sucesso.`);
            return newState;
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="bg-purple-100 text-purple-600 p-1.5 rounded-lg">🔔</span>
                    NOTIFICAÇÕES AUTOMÁTICAS
                </h3>
                <p className="text-slate-500 text-sm mt-1">Configure como e quando os pacientes são notificados</p>
                <div className="mt-2 inline-block bg-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    {Object.values(settings).filter(Boolean).length} ativos
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-4 text-sm text-slate-600 flex items-start gap-3">
                <span className="text-blue-500 font-bold">ⓘ</span>
                <div>
                    <span className="font-bold block mb-1">Personalização</span>
                    Mensagens personalizadas melhoram o comparecimento. As opções desta aba são persistidas para fluxos automáticos de comunicação.
                </div>
            </div>

            <div className="space-y-4">
                {/* Section 1 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                        <span className="text-blue-500">✉️</span>
                        <h4 className="font-bold text-slate-800">Confirmação de Agendamento</h4>
                    </div>
                    <div className="p-4 space-y-4">
                        <p className="text-sm text-slate-500 mb-4">Enviado automaticamente após criar um agendamento</p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">📧</div>
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">E-mail de Confirmação</div>
                                    <div className="text-xs text-slate-500">Envio automático por email</div>
                                </div>
                            </div>
                            <div 
                                onClick={() => toggleSetting('emailConf')}
                                className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${settings.emailConf ? 'bg-blue-500' : 'bg-slate-200'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${settings.emailConf ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">💬</div>
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">WhatsApp de Confirmação</div>
                                    <div className="text-xs text-slate-500">Envio automático via WhatsApp</div>
                                </div>
                            </div>
                            <div 
                                onClick={() => toggleSetting('wppConf')}
                                className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${settings.wppConf ? 'bg-emerald-500' : 'bg-slate-200'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${settings.wppConf ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 2 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                        <span className="text-amber-500">⏱️</span>
                        <h4 className="font-bold text-slate-800">Lembretes Automáticos</h4>
                    </div>
                    <div className="p-4 space-y-4">
                        <p className="text-sm text-slate-500 mb-4">Reduza o número de faltas com lembretes automáticos</p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">💬</div>
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">Lembrete 24h antes</div>
                                    <div className="text-xs text-slate-500">WhatsApp enviado 24h antes da consulta</div>
                                </div>
                            </div>
                            <div 
                                onClick={() => toggleSetting('rem24h')}
                                className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${settings.rem24h ? 'bg-amber-500' : 'bg-slate-200'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${settings.rem24h ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">💬</div>
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">Lembrete 2h antes</div>
                                    <div className="text-xs text-slate-500">WhatsApp enviado 2h antes da consulta</div>
                                </div>
                            </div>
                            <div 
                                onClick={() => toggleSetting('rem2h')}
                                className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${settings.rem2h ? 'bg-amber-500' : 'bg-slate-200'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${settings.rem2h ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 3 */}
                <div className={`border rounded-xl p-4 flex items-center justify-between transition-colors ${settings.cancel ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${settings.cancel ? 'bg-white text-red-500' : 'bg-slate-100 text-slate-400'}`}>🚫</div>
                        <div>
                            <div className="font-bold text-slate-800 text-sm">Notificar Cancelamentos</div>
                            <div className="text-xs text-slate-500">Avisar paciente quando agendamento é cancelado</div>
                        </div>
                    </div>
                    <div 
                        onClick={() => toggleSetting('cancel')}
                        className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${settings.cancel ? 'bg-red-500' : 'bg-slate-200'}`}
                    >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${settings.cancel ? 'right-1' : 'left-1'}`}></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
