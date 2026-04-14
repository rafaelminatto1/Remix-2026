
import React, { useState, useMemo } from 'react';
import { LandmarkIcon, CreditCardIcon, PlusIcon, WalletIcon, TrashIcon, SearchIcon, DownloadIcon, FileTextIcon } from './Icons';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Edit2Icon, XIcon } from 'lucide-react';

interface Account {
    id: string;
    name: string;
    type: 'checking' | 'savings' | 'credit' | 'cash';
    balance: number;
    institution?: string;
    lastDigits?: string;
}

const MOCK_ACCOUNTS: Account[] = [
    { id: '1', name: 'Itaú PJ', type: 'checking', balance: 15450.00, institution: 'Itaú' },
    { id: '2', name: 'Caixinha Clínica', type: 'cash', balance: 350.00 },
    { id: '3', name: 'Nubank PJ', type: 'credit', balance: -1200.00, institution: 'Nubank', lastDigits: '4589' },
];

const AccountsManager = () => {
    const [accounts, setAccounts] = useState<Account[]>(MOCK_ACCOUNTS);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Partial<Account>>({ type: 'checking', balance: 0 });
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<string>('all');

    const filteredAccounts = useMemo(() => {
        return accounts.filter(acc => {
            const matchesSearch = acc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  (acc.institution?.toLowerCase() || '').includes(searchTerm.toLowerCase());
            const matchesType = filterType === 'all' || acc.type === filterType;
            return matchesSearch && matchesType;
        });
    }, [accounts, searchTerm, filterType]);

    const handleOpenModal = (account?: Account) => {
        if (account) {
            setFormData(account);
            setEditingId(account.id);
        } else {
            setFormData({ type: 'checking', balance: 0, name: '', institution: '', lastDigits: '' });
            setEditingId(null);
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!formData.name || formData.balance === undefined) {
            toast.error("Preencha o nome e o saldo da conta.");
            return;
        }

        if (editingId) {
            setAccounts(accounts.map(a => a.id === editingId ? { ...formData, id: editingId } as Account : a));
            toast.success("Conta atualizada com sucesso!");
        } else {
            setAccounts([...accounts, { ...formData, id: Date.now().toString() } as Account]);
            toast.success("Nova conta adicionada!");
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if (confirm("Tem certeza que deseja remover esta conta?")) {
            setAccounts(accounts.filter(a => a.id !== id));
            toast.success("Conta removida!");
        }
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Relatório de Contas e Cartões', 14, 15);
        
        const tableData = filteredAccounts.map(acc => [
            acc.name,
            acc.institution || '-',
            acc.type === 'checking' ? 'Conta Corrente' : acc.type === 'credit' ? 'Cartão de Crédito' : acc.type === 'cash' ? 'Caixa Físico' : 'Poupança',
            `R$ ${acc.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
        ]);

        autoTable(doc, {
            head: [['Nome da Conta', 'Instituição', 'Tipo', 'Saldo Atual']],
            body: tableData,
            startY: 20,
        });

        doc.save('contas_fisioflow.pdf');
        toast.success('PDF exportado com sucesso!');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredAccounts.map(acc => ({
            'Nome da Conta': acc.name,
            'Instituição': acc.institution || '-',
            'Tipo': acc.type === 'checking' ? 'Conta Corrente' : acc.type === 'credit' ? 'Cartão de Crédito' : acc.type === 'cash' ? 'Caixa Físico' : 'Poupança',
            'Saldo Atual': acc.balance
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Contas");
        XLSX.writeFile(workbook, "contas_fisioflow.xlsx");
        toast.success('Excel exportado com sucesso!');
    };

    const getTypeIcon = (type: string) => {
        switch(type) {
            case 'credit': return <CreditCardIcon className="w-5 h-5 text-purple-600" />;
            case 'cash': return <WalletIcon className="w-5 h-5 text-emerald-600" />;
            default: return <LandmarkIcon className="w-5 h-5 text-blue-600" />;
        }
    };

    const totalBalance = filteredAccounts.reduce((acc, curr) => acc + curr.balance, 0);

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <LandmarkIcon className="w-6 h-6 text-primary" />
                        Contas e Cartões
                    </h2>
                    <p className="text-sm text-slate-500">Gerencie suas contas bancárias, caixas e cartões de crédito.</p>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <button onClick={exportToPDF} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Exportar PDF">
                        <FileTextIcon className="w-5 h-5" />
                    </button>
                    <button onClick={exportToExcel} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Exportar Excel">
                        <DownloadIcon className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => handleOpenModal()}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                    >
                        <PlusIcon className="w-4 h-4" /> Nova Conta
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative flex-1">
                    <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar por nome ou instituição..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="all">Todos os Tipos</option>
                    <option value="checking">Conta Corrente</option>
                    <option value="savings">Poupança</option>
                    <option value="cash">Caixa Físico</option>
                    <option value="credit">Cartão de Crédito</option>
                </select>
            </div>

            {/* Summary */}
            <div className="bg-slate-900 rounded-xl p-6 text-white flex justify-between items-center shadow-sm">
                <div>
                    <p className="text-sm text-slate-400 font-medium mb-1">Saldo Total Consolidado</p>
                    <h3 className={`text-3xl font-bold ${totalBalance < 0 ? 'text-red-400' : 'text-white'}`}>
                        R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </h3>
                </div>
                <div className="hidden md:block text-right">
                    <p className="text-sm text-slate-400">Contas visíveis: {filteredAccounts.length}</p>
                </div>
            </div>

            {/* Accounts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAccounts.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
                        Nenhuma conta encontrada para os filtros aplicados.
                    </div>
                ) : (
                    filteredAccounts.map(acc => (
                        <div key={acc.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group hover:border-blue-300 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-3 rounded-xl ${acc.type === 'credit' ? 'bg-purple-50' : acc.type === 'cash' ? 'bg-emerald-50' : 'bg-blue-50'}`}>
                                        {getTypeIcon(acc.type)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800">{acc.name}</h3>
                                        <p className="text-xs text-slate-500 font-medium">
                                            {acc.type === 'checking' ? 'Conta Corrente' : acc.type === 'credit' ? 'Cartão Crédito' : acc.type === 'cash' ? 'Caixa Físico' : 'Poupança'}
                                            {acc.institution && ` • ${acc.institution}`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleOpenModal(acc)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                                        <Edit2Icon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(acc.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="flex justify-between items-end mt-6 pt-4 border-t border-slate-100">
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Saldo Atual</p>
                                    <p className={`text-2xl font-bold tracking-tight ${acc.balance < 0 ? 'text-red-500' : 'text-slate-900'}`}>
                                        R$ {acc.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </p>
                                </div>
                                {acc.lastDigits && <span className="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded">•••• {acc.lastDigits}</span>}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal CRUD */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Editar Conta' : 'Nova Conta'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Conta *</label>
                                <input 
                                    type="text"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="Ex: Itaú PJ" 
                                    value={formData.name || ''} 
                                    onChange={e => setFormData({...formData, name: e.target.value})} 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo *</label>
                                    <select 
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                        value={formData.type}
                                        onChange={e => setFormData({...formData, type: e.target.value as any})}
                                    >
                                        <option value="checking">Conta Corrente</option>
                                        <option value="savings">Poupança</option>
                                        <option value="cash">Caixa Físico</option>
                                        <option value="credit">Cartão de Crédito</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Saldo Atual *</label>
                                    <input 
                                        type="number" 
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="0.00" 
                                        value={formData.balance === 0 ? '' : formData.balance} 
                                        onChange={e => setFormData({...formData, balance: parseFloat(e.target.value) || 0})} 
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Instituição</label>
                                    <input 
                                        type="text"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="Ex: Itaú, Nubank" 
                                        value={formData.institution || ''} 
                                        onChange={e => setFormData({...formData, institution: e.target.value})} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Últimos 4 dígitos</label>
                                    <input 
                                        type="text"
                                        maxLength={4}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="Ex: 4589" 
                                        value={formData.lastDigits || ''} 
                                        onChange={e => setFormData({...formData, lastDigits: e.target.value})} 
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                                Cancelar
                            </button>
                            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">
                                Salvar Conta
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccountsManager;
