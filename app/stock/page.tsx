"use client";

import type React from "react";
import { useEffect, useState } from "react";
import {
  BoxIcon,
  ClockIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  WarningIcon,
} from "../../components/Icons";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../services/api";
import type { Product } from "../../types";

export default function StockPage() {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.clinicId) return;

    const load = async () => {
      setLoading(true);
      try {
        const [data, pred] = await Promise.all([
          api.stock.list(profile.clinicId),
          api.stock.getRestockPredictions(profile.clinicId),
        ]);
        setProducts(data);
        setPredictions(pred);
      } catch (_e) {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [profile?.clinicId]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Geral",
    quantity: 10,
    minQuantity: 5,
    unit: "unid",
  });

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
    setNewItem({ name: "", category: "Geral", quantity: 10, minQuantity: 5, unit: "unid" });
  };

  const handleEdit = (product: Product) => {
    setEditingItem(product);
    setNewItem({
      name: product.name,
      category: product.category,
      quantity: product.quantity,
      minQuantity: product.minQuantity,
      unit: product.unit,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Remover item?")) {
      await api.stock.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Carregando estoque...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BoxIcon className="w-6 h-6 text-primary" />
            Controle de Estoque Inteligente
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Gerencie insumos e materiais com predição de ruptura.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all active:scale-[0.98] shadow-lg shadow-slate-200"
        >
          <PlusIcon className="w-4 h-4" /> Novo Item
        </button>
      </div>

      {/* Prediction Cards */}
      {predictions.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl text-white shadow-xl overflow-hidden relative group">
          <div className="relative z-10">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
              <SparklesIcon className="w-5 h-5 text-indigo-200 animate-pulse" />
              IA de Suprimentos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {predictions
                .filter((p) => p.status === "critical")
                .slice(0, 3)
                .map((p) => (
                  <div
                    key={p.id}
                    className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl flex items-center gap-4 hover:bg-white/20 transition-colors cursor-default"
                  >
                    <div className="p-2.5 bg-red-500/30 rounded-lg">
                      <ClockIcon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest">
                        Risco em {p.weeksLeft} semanas
                      </p>
                      <p className="font-bold text-white text-sm">{p.name}</p>
                    </div>
                  </div>
                ))}
              {predictions.filter((p) => p.status === "critical").length === 0 && (
                <div className="col-span-full py-4 text-center text-blue-100 text-sm font-bold">
                  ✅ Nível de estoque saudável para o próximo mês.
                </div>
              )}
            </div>
          </div>
          <SparklesIcon className="absolute -right-10 -bottom-10 w-48 h-48 opacity-10 rotate-12 transition-transform group-hover:scale-110 duration-500" />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/50 text-slate-500 font-bold border-b border-slate-200 text-[10px] uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Item</th>
              <th className="px-6 py-4">Categoria</th>
              <th className="px-6 py-4 text-center">Quantidade</th>
              <th className="px-6 py-4">Última Reposição</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                <td className="px-6 py-4 text-slate-500">
                  <span className="px-2.5 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-600 border border-slate-200/50 uppercase tracking-tighter">
                    {p.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex flex-col items-center">
                    <span className="font-black text-slate-800 text-base">{p.quantity}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{p.unit}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500 text-xs">{p.lastRestock}</td>
                <td className="px-6 py-4">
                  {p.quantity <= p.minQuantity ? (
                    <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1 rounded-full text-[10px] font-black w-fit border border-red-100 animate-pulse">
                      <WarningIcon className="w-3 h-3" /> CRÍTICO
                    </span>
                  ) : (
                    <span className="text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-[10px] font-black border border-emerald-100 uppercase tracking-tight">
                      Adequado
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(p)}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-all"
                    >
                      <svg
                        className="w-4.5 h-4.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <TrashIcon className="w-4.5 h-4.5" />
                    </button>
                  </div>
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
              <h3 className="font-bold text-slate-800">
                {editingItem ? "Editar Item" : "Novo Item"}
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingItem(null);
                  setNewItem({
                    name: "",
                    category: "Geral",
                    quantity: 10,
                    minQuantity: 5,
                    unit: "unid",
                  });
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nome do Item
                </label>
                <input
                  type="text"
                  required
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  placeholder="Ex: Luvas de Procedimento"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Categoria
                  </label>
                  <input
                    type="text"
                    required
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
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
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    placeholder="Ex: cx, unid, pacote"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Quantidade Inicial
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newItem.quantity}
                    onChange={(e) =>
                      setNewItem({ ...newItem, quantity: parseInt(e.target.value, 10) })
                    }
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Quantidade Mínima
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newItem.minQuantity}
                    onChange={(e) =>
                      setNewItem({ ...newItem, minQuantity: parseInt(e.target.value, 10) })
                    }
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
                    setNewItem({
                      name: "",
                      category: "Geral",
                      quantity: 10,
                      minQuantity: 5,
                      unit: "unid",
                    });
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
