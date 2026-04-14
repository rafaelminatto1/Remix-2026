'use client';

import React, { useState } from 'react';
import { 
    MessageCircleIcon, 
    PlusIcon, 
    UsersIcon, 
    CalendarIcon, 
    CheckCircleIcon,
    AlertCircleIcon,
    SettingsIcon,
    SearchIcon,
    SendIcon,
    VideoIcon,
    FileTextIcon,
    SparklesIcon,
    XIcon
} from './Icons';

interface Automation {
    id: string;
    name: string;
    trigger: string;
    condition: string;
    action: string;
    status: 'active' | 'paused';
}

const MOCK_AUTOMATIONS: Automation[] = [
    { id: '1', name: 'Lembrete de Sessão', trigger: '24h antes da sessão', condition: 'Status = Confirmado', action: 'Enviar template: Lembrete Padrão', status: 'active' },
    { id: '2', name: 'Reativação de Pacientes', trigger: '60 dias sem agendamento', condition: 'Alta = Falso', action: 'Enviar template: Saudade & Promoção', status: 'active' },
    { id: '3', name: 'Conteúdo: Hérnia de Disco', trigger: 'Após 1ª Sessão', condition: 'Patologia = Hérnia de Disco', action: 'Enviar Vídeo: Exercícios em Casa', status: 'active' },
    { id: '4', name: 'Pesquisa NPS (Pós-Alta)', trigger: '2 dias após Alta', condition: 'Status = Alta', action: 'Enviar Link: Pesquisa de Satisfação', status: 'paused' },
    { id: '5', name: 'Feliz Aniversário', trigger: 'No dia do aniversário', condition: 'Todos', action: 'Enviar template: Parabéns', status: 'active' },
];

const MOCK_CHATS = [
    { id: '1', name: 'Ana Silva', lastMessage: 'Sim, confirmo para amanhã!', time: '10:30', unread: 0, pathology: 'Lombalgia' },
    { id: '2', name: 'Carlos Santos', lastMessage: 'Pode me mandar aquele vídeo de alongamento?', time: '09:15', unread: 1, pathology: 'Hérnia de Disco' },
    { id: '3', name: 'Mariana Costa', lastMessage: 'Obrigada pelo lembrete.', time: 'Ontem', unread: 0, pathology: 'Pós-operatório LCA' },
];

const WhatsAppCRM: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'inbox' | 'automations'>('automations');
    const [automations, setAutomations] = useState<Automation[]>(MOCK_AUTOMATIONS);
    const [isAutomationModalOpen, setIsAutomationModalOpen] = useState(false);
    
    // Chat state
    const [selectedChat, setSelectedChat] = useState(MOCK_CHATS[0]);
    const [messageText, setMessageText] = useState('');

    const toggleAutomationStatus = (id: string) => {
        setAutomations(prev => prev.map(a => 
            a.id === id ? { ...a, status: a.status === 'active' ? 'paused' : 'active' } : a
        ));
    };

    return (
        <div className="h-full flex flex-col space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <MessageCircleIcon className="w-6 h-6 text-emerald-500" />
                        WhatsApp CRM & Automações
                    </h2>
                    <p className="text-sm text-slate-500">Integração Oficial WhatsApp Business API</p>
                </div>
                
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button 
                        onClick={() => setActiveTab('inbox')}
                        className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${activeTab === 'inbox' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Caixa de Entrada
                    </button>
                    <button 
                        onClick={() => setActiveTab('automations')}
                        className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${activeTab === 'automations' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Automações
                    </button>
                </div>
            </div>

            {/* Content Area */}
            {activeTab === 'automations' ? (
                <div className="flex-1 flex flex-col space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-800">Fluxos de Mensagens (Drip Campaigns)</h3>
                        <button 
                            onClick={() => setIsAutomationModalOpen(true)}
                            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                            <PlusIcon className="w-4 h-4" />
                            Nova Automação
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    <UsersIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Reativação</p>
                                    <p className="text-xl font-black text-slate-800">18%</p>
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-500">Pacientes inativos que retornaram este mês.</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                    <VideoIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Conteúdo Específico</p>
                                    <p className="text-xl font-black text-slate-800">45</p>
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-500">Vídeos/Artigos enviados baseados em patologia.</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                                    <CalendarIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Lembretes</p>
                                    <p className="text-xl font-black text-slate-800">98%</p>
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-500">Taxa de entrega de lembretes de sessão.</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Nome da Automação</th>
                                    <th className="px-6 py-4">Gatilho (Cronologia)</th>
                                    <th className="px-6 py-4">Condição</th>
                                    <th className="px-6 py-4">Ação</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {automations.map((auto) => (
                                    <tr key={auto.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-900">{auto.name}</td>
                                        <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                                            <CalendarIcon className="w-4 h-4 text-slate-400" />
                                            {auto.trigger}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium">
                                                {auto.condition}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{auto.action}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => toggleAutomationStatus(auto.id)}
                                                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                                                    auto.status === 'active' 
                                                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                }`}
                                            >
                                                {auto.status === 'active' ? 'Ativo' : 'Pausado'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
                    {/* Chat List */}
                    <div className="w-1/3 border-r border-slate-200 flex flex-col">
                        <div className="p-4 border-b border-slate-100">
                            <div className="relative">
                                <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Buscar paciente..." 
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {MOCK_CHATS.map(chat => (
                                <div 
                                    key={chat.id} 
                                    onClick={() => setSelectedChat(chat)}
                                    className={`p-4 border-b border-slate-50 cursor-pointer transition-colors ${selectedChat.id === chat.id ? 'bg-emerald-50/50' : 'hover:bg-slate-50'}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className="font-bold text-slate-900 text-sm">{chat.name}</h4>
                                        <span className="text-[10px] text-slate-400 font-medium">{chat.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 truncate pr-4">{chat.lastMessage}</p>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-medium">
                                            {chat.pathology}
                                        </span>
                                        {chat.unread > 0 && (
                                            <span className="bg-emerald-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                                                {chat.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chat Window */}
                    <div className="flex-1 flex flex-col bg-slate-50/50">
                        {/* Chat Header */}
                        <div className="p-4 bg-white border-b border-slate-200 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold text-lg">
                                    {selectedChat.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{selectedChat.name}</h3>
                                    <p className="text-xs text-slate-500">Patologia: {selectedChat.pathology}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" title="Enviar Conteúdo">
                                    <VideoIcon className="w-5 h-5" />
                                </button>
                                <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" title="Ver Prontuário">
                                    <FileTextIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                            <div className="flex justify-center">
                                <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-1 rounded-full font-medium">Hoje</span>
                            </div>
                            <div className="flex flex-col gap-1 items-start">
                                <span className="text-[10px] text-slate-400 ml-1">Automação (Lembrete) - 09:00</span>
                                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-sm max-w-[80%] shadow-sm">
                                    <p className="text-sm text-slate-700">Olá {selectedChat.name}, sua sessão de fisioterapia está confirmada para amanhã às 14:00. Responda SIM para confirmar.</p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 items-end">
                                <span className="text-[10px] text-slate-400 mr-1">{selectedChat.time}</span>
                                <div className="bg-emerald-500 text-white p-3 rounded-2xl rounded-tr-sm max-w-[80%] shadow-sm">
                                    <p className="text-sm">{selectedChat.lastMessage}</p>
                                </div>
                            </div>
                        </div>

                        {/* Chat Input */}
                        <div className="p-4 bg-white border-t border-slate-200">
                            <div className="flex gap-2">
                                <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors">
                                    <PlusIcon className="w-5 h-5" />
                                </button>
                                <input 
                                    type="text" 
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Digite uma mensagem..." 
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                />
                                <button className="p-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors flex items-center justify-center w-10 h-10">
                                    <SendIcon className="w-4 h-4 ml-1" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Nova Automação */}
            {isAutomationModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <SparklesIcon className="w-5 h-5 text-emerald-500" />
                                Criar Nova Automação
                            </h3>
                            <button onClick={() => setIsAutomationModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome da Automação</label>
                                <input type="text" placeholder="Ex: Boas-vindas Lombalgia" className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" />
                            </div>
                            
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">1. Gatilho (Quando?)</label>
                                    <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white">
                                        <option>X dias após a última sessão</option>
                                        <option>X horas antes do agendamento</option>
                                        <option>Após a 1ª sessão</option>
                                        <option>No dia do aniversário</option>
                                        <option>X dias após a Alta</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">2. Condição (Para quem?)</label>
                                    <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white">
                                        <option>Todos os pacientes</option>
                                        <option>Patologia = Lombalgia</option>
                                        <option>Patologia = Hérnia de Disco</option>
                                        <option>Status = Inativo</option>
                                        <option>Idade &gt; 60 anos</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">3. Ação (O que enviar?)</label>
                                    <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white">
                                        <option>Enviar Template: Lembrete</option>
                                        <option>Enviar Template: Reativação / Promoção</option>
                                        <option>Enviar Link de Vídeo (YouTube)</option>
                                        <option>Enviar Post do Blog</option>
                                        <option>Enviar Pesquisa NPS</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                            <button onClick={() => setIsAutomationModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                                Cancelar
                            </button>
                            <button onClick={() => setIsAutomationModalOpen(false)} className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm">
                                Salvar e Ativar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WhatsAppCRM;
