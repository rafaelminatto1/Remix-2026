
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { TrendingUpIcon, TrendingDownIcon, CalendarIcon, FilterIcon, PlusIcon } from './Icons';
import { Edit2Icon, TrashIcon, XIcon, SearchIcon, DownloadIcon, FileTextIcon as FilePdfIcon } from 'lucide-react';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface CashFlowEntry {
    id: string;
    date: string;
    desc: string;
    in: number;
    out: number;
    balance: number;
    category: string;
    patientId?: string;
    patientName?: string;
}

const MOCK_ENTRIES: CashFlowEntry[] = [
    { id: '1', date: '2024-03-20', desc: 'Recebimento Convênios', in: 1500, out: 0, balance: 15450, category: 'Receita' },
    { id: '2', date: '2024-03-19', desc: 'Pagamento Aluguel', in: 0, out: 2500, balance: 13950, category: 'Despesa Fixa' },
    { id: '3', date: '2024-03-19', desc: 'Consultas Particulares', in: 800, out: 0, balance: 16450, category: 'Receita' },
    { id: '4', date: '2024-03-18', desc: 'Compra Insumos', in: 0, out: 450, balance: 15650, category: 'Despesa Variável' },
];

const CashFlow = () => {
    const [entries, setEntries] = useState<CashFlowEntry[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    
    const [patients, setPatients] = useState<any[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem('fisioflow_cashflow');
        if (saved) {
            try {
                setEntries(JSON.parse(saved));
            } catch (e) {
                setEntries(MOCK_ENTRIES);
            }
        } else {
            setEntries(MOCK_ENTRIES);
        }
        setIsLoaded(true);

        // Fetch patients for linking
        import('../services/api').then(({ api }) => {
            api.patients.list().then(setPatients).catch(console.error);
        });
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('fisioflow_cashflow', JSON.stringify(entries));
        }
    }, [entries, isLoaded]);
    
    // CRUD State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isCustomCategory, setIsCustomCategory] = useState(false);
    const [formData, setFormData] = useState<Partial<CashFlowEntry>>({
        date: new Date().toISOString().split('T')[0],
        desc: '',
        in: 0,
        out: 0,
        category: 'Receita'
    });

    const availableCategories = useMemo(() => {
        const predefinedCategories = ['Receita', 'Despesa Fixa', 'Despesa Variável', 'Impostos', 'Folha de Pagamento'];
        const cats = new Set(predefinedCategories);
        entries.forEach(e => {
            if (e.category) cats.add(e.category);
        });
        return Array.from(cats);
    }, [entries]);

    // Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all'); // all, in, out

    const filteredEntries = useMemo(() => {
        return entries.filter(e => {
            const matchesSearch = e.desc.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  e.category.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = typeFilter === 'all' || 
                                (typeFilter === 'in' && e.in > 0) || 
                                (typeFilter === 'out' && e.out > 0);
            return matchesSearch && matchesType;
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [entries, searchTerm, typeFilter]);

    // Recalculate balances based on sorted entries (oldest to newest for calculation)
    const entriesWithBalance = useMemo(() => {
        let currentBalance = 15000; // Starting mock balance
        const sorted = [...filteredEntries].reverse();
        return sorted.map(e => {
            currentBalance = currentBalance + e.in - e.out;
            return { ...e, balance: currentBalance };
        }).reverse();
    }, [filteredEntries]);

    const handleOpenModal = (entry?: CashFlowEntry) => {
        if (entry) {
            setFormData(entry);
            setEditingId(entry.id);
            setIsCustomCategory(!availableCategories.includes(entry.category));
        } else {
            setFormData({
                date: new Date().toISOString().split('T')[0],
                desc: '',
                in: 0,
                out: 0,
                category: 'Receita'
            });
            setEditingId(null);
            setIsCustomCategory(false);
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!formData.desc || !formData.date || (!formData.in && !formData.out)) {
            toast.error("Preencha descrição, data e um valor (entrada ou saída).");
            return;
        }

        if (editingId) {
            setEntries(entries.map(e => e.id === editingId ? { ...formData, id: editingId } as CashFlowEntry : e));
            toast.success("Lançamento atualizado!");
        } else {
            const newId = Date.now().toString();
            setEntries([{ ...formData, id: newId } as CashFlowEntry, ...entries]);
            toast.success("Novo lançamento adicionado!");
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if (confirm("Excluir este lançamento?")) {
            setEntries(entries.filter(e => e.id !== id));
            toast.success("Lançamento excluído!");
        }
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Relatório de Fluxo de Caixa', 14, 15);
        
        const tableData = entriesWithBalance.map(e => [
            new Date(e.date).toLocaleDateString('pt-BR'),
            e.desc,
            e.category,
            e.in > 0 ? `+ R$ ${e.in.toFixed(2)}` : '-',
            e.out > 0 ? `- R$ ${e.out.toFixed(2)}` : '-',
            `R$ ${e.balance.toFixed(2)}`
        ]);

        autoTable(doc, {
            head: [['Data', 'Descrição', 'Categoria', 'Entradas', 'Saídas', 'Saldo']],
            body: tableData,
            startY: 20,
        });

        doc.save('fluxo_caixa_fisioflow.pdf');
        toast.success('PDF exportado com sucesso!');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(entriesWithBalance.map(e => ({
            'Data': new Date(e.date).toLocaleDateString('pt-BR'),
            'Descrição': e.desc,
            'Categoria': e.category,
            'Entradas': e.in,
            'Saídas': e.out,
            'Saldo': e.balance
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Fluxo de Caixa");
        XLSX.writeFile(workbook, "fluxo_caixa_fisioflow.xlsx");
        toast.success('Excel exportado com sucesso!');
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <TrendingUpIcon className="w-6 h-6 text-emerald-500" />
                        Fluxo de Caixa Diário
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Acompanhamento detalhado de entradas e saídas.</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <button onClick={exportToPDF} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Exportar PDF">
                        <FilePdfIcon className="w-5 h-5" />
                    </button>
                    <button onClick={exportToExcel} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Exportar Excel">
                        <DownloadIcon className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => handleOpenModal()}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 shadow-sm"
                    >
                        <PlusIcon className="w-4 h-4" /> Novo Lançamento
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative flex-1">
                    <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar por descrição ou categoria..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="all">Todas as Movimentações</option>
                    <option value="in">Apenas Entradas</option>
                    <option value="out">Apenas Saídas</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                    <h3 className="font-bold text-slate-800 text-sm">Lançamentos</h3>
                    <span className="text-xs text-slate-500">{entriesWithBalance.length} registros</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Data</th>
                                <th className="px-6 py-4">Descrição</th>
                                <th className="px-6 py-4">Categoria</th>
                                <th className="px-6 py-4 text-right text-emerald-600">Entradas</th>
                                <th className="px-6 py-4 text-right text-red-600">Saídas</th>
                                <th className="px-6 py-4 text-right">Saldo Acumulado</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {entriesWithBalance.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                                        Nenhum lançamento encontrado para os filtros aplicados.
                                    </td>
                                </tr>
                            ) : (
                                entriesWithBalance.map((e) => (
                                    <tr key={e.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            {new Date(e.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-900">
                                            {e.desc}
                                            {e.patientName && <div className="text-xs text-slate-500 font-normal mt-0.5">{e.patientName}</div>}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-xs">
                                            <span className="bg-slate-100 px-2 py-1 rounded-md">{e.category}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-emerald-600 font-medium">
                                            {e.in > 0 ? `+ R$ ${e.in.toFixed(2)}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right text-red-600 font-medium">
                                            {e.out > 0 ? `- R$ ${e.out.toFixed(2)}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                                            R$ {e.balance.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleOpenModal(e)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                                                    <Edit2Icon className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(e.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal CRUD */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Editar Lançamento' : 'Novo Lançamento'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição *</label>
                                <input 
                                    type="text"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="Ex: Pagamento Aluguel" 
                                    value={formData.desc || ''} 
                                    onChange={e => setFormData({...formData, desc: e.target.value})} 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Data *</label>
                                    <input 
                                        type="date" 
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        value={formData.date || ''} 
                                        onChange={e => setFormData({...formData, date: e.target.value})} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                                    {!isCustomCategory ? (
                                        <select 
                                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                            value={formData.category || ''} 
                                            onChange={e => {
                                                if (e.target.value === 'outro') {
                                                    setIsCustomCategory(true);
                                                    setFormData({...formData, category: ''});
                                                } else {
                                                    setFormData({...formData, category: e.target.value});
                                                }
                                            }} 
                                        >
                                            <option value="">Selecione...</option>
                                            {availableCategories.map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                            <option value="outro">+ Outro (Nova Categoria)</option>
                                        </select>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                                placeholder="Nome da nova categoria" 
                                                value={formData.category || ''} 
                                                onChange={e => setFormData({...formData, category: e.target.value})} 
                                                autoFocus
                                            />
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setIsCustomCategory(false);
                                                    if (!availableCategories.includes(formData.category || '')) {
                                                        setFormData({...formData, category: 'Receita'});
                                                    }
                                                }}
                                                className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                                                title="Voltar para lista"
                                            >
                                                <XIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Entrada (R$)</label>
                                    <input 
                                        type="number" 
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none" 
                                        placeholder="0.00" 
                                        value={formData.in === 0 ? '' : formData.in} 
                                        onChange={e => setFormData({...formData, in: parseFloat(e.target.value) || 0, out: 0})} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Saída (R$)</label>
                                    <input 
                                        type="number" 
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                        placeholder="0.00" 
                                        value={formData.out === 0 ? '' : formData.out} 
                                        onChange={e => setFormData({...formData, out: parseFloat(e.target.value) || 0, in: 0})} 
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Paciente (Opcional)</label>
                                <select 
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.patientId || ''}
                                    onChange={e => {
                                        const patientId = e.target.value;
                                        const patientName = patients.find(p => p.id === patientId)?.name || '';
                                        setFormData({...formData, patientId, patientName});
                                    }}
                                >
                                    <option value="">Selecione um paciente...</option>
                                    {patients.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                                Cancelar
                            </button>
                            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">
                                Salvar Lançamento
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CashFlow;
