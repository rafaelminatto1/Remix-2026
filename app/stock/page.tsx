
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Product } from '../../types';
import { BoxIcon, PlusIcon, TrashIcon, WarningIcon } from '../../components/Icons';

export default function StockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
        const data = await api.stock.list();
        setProducts(data);
        setLoading(false);
    };
    load();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);
  const [newItem, setNewItem] = useState({ name: '', category: 'Geral', quantity: 10, minQuantity: 5, unit: 'unid' });

  const handleAdd = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newItem.name) return;
      
      if (editingItem) {
          await api.stock.update(editingItem.id, newItem);
      } else {
          await api.stock.create({ ...newItem, lastRestock: new Date().toLocaleDateString() });
      }
      
      const data = await api.stock.list();
      setProducts(data);
      setIsModalOpen(false);
      setEditingItem(null);
      setNewItem({ name: '', category: 'Geral', quantity: 10, minQuantity: 5, unit: 'unid' });
  };

  const handleEdit = (product: Product) => {
      setEditingItem(product);
      setNewItem({
          name: product.name,
          category: product.category,
          quantity: product.quantity,
          minQuantity: product.minQuantity,
          unit: product.unit
      });
      setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
      if(confirm("Remover item?")) {
          await api.stock.delete(id);
          setProducts(prev => prev.filter(p => p.id !== id));
      }
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Carregando estoque...</div>;

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <BoxIcon className="w-6 h-6 text-primary" />
                    Controle de Estoque
                </h2>
                <p className="text-sm text-slate-500">Gerencie insumos e materiais da clínica.</p>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition-colors shadow-sm">
                <PlusIcon className="w-4 h-4" /> Novo Item
            </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4">Item</th>
                        <th className="px-6 py-4">Categoria</th>
                        <th className="px-6 py-4">Quantidade</th>
                        <th className="px-6 py-4">Última Reposição</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {products.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-900">{p.name}</td>
                            <td className="px-6 py-4 text-slate-500">{p.category}</td>
                            <td className="px-6 py-4">
                                <span className="font-bold">{p.quantity}</span> <span className="text-xs text-slate-400">{p.unit}</span>
                            </td>
                            <td className="px-6 py-4 text-slate-500">{p.lastRestock}</td>
                            <td className="px-6 py-4">
                                {p.quantity <= p.minQuantity ? (
                                    <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-bold w-fit">
                                        <WarningIcon className="w-3 h-3" /> Baixo
                                    </span>
                                ) : (
                                    <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs font-bold">Normal</span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button onClick={() => handleEdit(p)} className="text-slate-400 hover:text-amber-500 p-2 mr-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                                </button>
                                <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500 p-2">
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {isModalOpen && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800">{editingItem ? 'Editar Item' : 'Novo Item'}</h3>
                        <button onClick={() => {
                            setIsModalOpen(false);
                            setEditingItem(null);
                            setNewItem({ name: '', category: 'Geral', quantity: 10, minQuantity: 5, unit: 'unid' });
                        }} className="text-slate-400 hover:text-slate-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    </div>
                    <form onSubmit={handleAdd} className="p-4 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Nome do Item</label>
                            <input 
                                type="text" 
                                required
                                value={newItem.name}
                                onChange={e => setNewItem({...newItem, name: e.target.value})}
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                placeholder="Ex: Luvas de Procedimento"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Categoria</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newItem.category}
                                    onChange={e => setNewItem({...newItem, category: e.target.value})}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                    placeholder="Ex: Descartáveis"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Unidade</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newItem.unit}
                                    onChange={e => setNewItem({...newItem, unit: e.target.value})}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                    placeholder="Ex: cx, unid, pacote"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantidade Inicial</label>
                                <input 
                                    type="number" 
                                    required
                                    min="0"
                                    value={newItem.quantity}
                                    onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value)})}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantidade Mínima</label>
                                <input 
                                    type="number" 
                                    required
                                    min="0"
                                    value={newItem.minQuantity}
                                    onChange={e => setNewItem({...newItem, minQuantity: parseInt(e.target.value)})}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                />
                            </div>
                        </div>
                        <div className="pt-4 flex gap-2 justify-end">
                            <button 
                                type="button"
                                onClick={() => {
                                    setIsModalOpen(false);
                                    setEditingItem(null);
                                    setNewItem({ name: '', category: 'Geral', quantity: 10, minQuantity: 5, unit: 'unid' });
                                }}
                                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                className="px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
                            >
                                Salvar Item
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
}
