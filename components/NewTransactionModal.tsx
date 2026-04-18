"use client";

import { XIcon } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Patient {
  id: string;
  name: string;
}

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  initialData?: any;
  patients: Patient[];
  availableCategories: string[];
}

const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  patients,
  availableCategories,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [formData, setFormData] = useState<any>({
    date: new Date().toISOString().split("T")[0],
    desc: "",
    in: 0,
    out: 0,
    category: "Receita",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setEditingId(initialData.id);
      setIsCustomCategory(!availableCategories.includes(initialData.category));
    } else {
      setFormData({
        date: new Date().toISOString().split("T")[0],
        desc: "",
        in: 0,
        out: 0,
        category: "Receita",
      });
      setEditingId(null);
      setIsCustomCategory(false);
    }
  }, [initialData, availableCategories]);

  const handleSave = async () => {
    if (!formData.desc || !formData.date || (!formData.in && !formData.out)) {
      toast.error("Preencha descrição, data e um valor (entrada ou saída).");
      return;
    }

    try {
      await onSave(formData);
      onClose();
    } catch (_error) {
      toast.error("Erro ao salvar lançamento");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {editingId ? "Editar Lançamento" : "Novo Lançamento"}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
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
              value={formData.desc || ""}
              onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Data *</label>
              <input
                type="date"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.date || ""}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
              {!isCustomCategory ? (
                <select
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={formData.category || ""}
                  onChange={(e) => {
                    if (e.target.value === "outro") {
                      setIsCustomCategory(true);
                      setFormData({ ...formData, category: "" });
                    } else {
                      setFormData({ ...formData, category: e.target.value });
                    }
                  }}
                >
                  <option value="">Selecione...</option>
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="outro">+ Outro (Nova Categoria)</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Nome da nova categoria"
                    value={formData.category || ""}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomCategory(false);
                      if (!availableCategories.includes(formData.category || "")) {
                        setFormData({ ...formData, category: "Receita" });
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
                value={formData.in === 0 ? "" : formData.in}
                onChange={(e) =>
                  setFormData({ ...formData, in: parseFloat(e.target.value) || 0, out: 0 })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Saída (R$)</label>
              <input
                type="number"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none"
                placeholder="0.00"
                value={formData.out === 0 ? "" : formData.out}
                onChange={(e) =>
                  setFormData({ ...formData, out: parseFloat(e.target.value) || 0, in: 0 })
                }
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Paciente (Opcional)
            </label>
            <select
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              value={formData.patientId || ""}
              onChange={(e) => {
                const patientId = e.target.value;
                const patientName = patients.find((p) => p.id === patientId)?.name || "";
                setFormData({ ...formData, patientId, patientName });
              }}
            >
              <option value="">Selecione um paciente...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
          >
            Salvar Lançamento
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewTransactionModal;
