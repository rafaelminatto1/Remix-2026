"use client";

import type React from "react";
import { useState } from "react";
import ClinicalTestsLibrary, { MOCK_TESTS } from "@/components/ClinicalTestsLibrary";
import { CheckCircleIcon, FileTextIcon, PlusIcon, XIcon } from "@/components/Icons";

export default function ClinicalTestsPage() {
  const [tests, setTests] = useState(MOCK_TESTS);
  const [selectedTest, setSelectedTest] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<any | null>(null);

  const handleSaveTest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTest = {
      id: editingTest ? editingTest.id : Math.random().toString(36).substr(2, 9),
      name: formData.get("name") as string,
      nameEn: formData.get("nameEn") as string,
      category: formData.get("category") as string,
      region: formData.get("region") as string,
      purpose: formData.get("purpose") as string,
      execution: formData.get("execution") as string,
      interpretation: formData.get("interpretation") as string,
      reference: formData.get("reference") as string,
      tags: (formData.get("tags") as string)
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      isCustom: true,
      materialsCount: 0,
    };

    if (editingTest) {
      setTests(tests.map((t) => (t.id === editingTest.id ? newTest : t)));
    } else {
      setTests([...tests, newTest]);
    }
    setIsModalOpen(false);
    setEditingTest(null);
  };

  const handleDeleteTest = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este teste?")) {
      setTests(tests.filter((t) => t.id !== id));
    }
  };

  const openNewModal = () => {
    setEditingTest(null);
    setIsModalOpen(true);
  };

  const openEditModal = (test: any) => {
    setEditingTest(test);
    setIsModalOpen(true);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Biblioteca de Testes Clínicos</h1>
          <p className="text-gray-500 text-sm mt-1">
            <span className="font-medium text-gray-900">{tests.length}</span> testes ·{" "}
            <span className="text-emerald-600 font-medium">
              {tests.filter((t) => t.category === "Ortopedia").length}
            </span>{" "}
            ortopedia ·{" "}
            <span className="text-blue-600 font-medium">
              {tests.filter((t) => t.category === "Esportiva").length}
            </span>{" "}
            esportiva
          </p>
        </div>
        <button
          onClick={openNewModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Novo teste
        </button>
      </div>

      <ClinicalTestsLibrary
        tests={tests}
        onTestSelect={setSelectedTest}
        onEditTest={openEditModal}
        onDeleteTest={handleDeleteTest}
      />

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
              <h2 className="text-lg font-bold text-gray-900">
                {editingTest ? "Editar Teste" : "Novo Teste Clínico"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTest} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Teste
                  </label>
                  <input
                    name="name"
                    defaultValue={editingTest?.name}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome em Inglês (Opcional)
                  </label>
                  <input
                    name="nameEn"
                    defaultValue={editingTest?.nameEn}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                  <select
                    name="category"
                    defaultValue={editingTest?.category || "Ortopedia"}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option>Ortopedia</option>
                    <option>Esportiva</option>
                    <option>Pós-Operatório</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Região</label>
                  <select
                    name="region"
                    defaultValue={editingTest?.region || "Joelho"}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option>Joelho</option>
                    <option>Ombro</option>
                    <option>Quadril</option>
                    <option>Tornozelo</option>
                    <option>Cervical</option>
                    <option>Membro Inferior</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Objetivo / Propósito
                </label>
                <textarea
                  name="purpose"
                  defaultValue={editingTest?.purpose}
                  required
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Protocolo de Execução
                </label>
                <textarea
                  name="execution"
                  defaultValue={editingTest?.execution}
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interpretação Positiva
                </label>
                <textarea
                  name="interpretation"
                  defaultValue={editingTest?.interpretation}
                  required
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Referência (Opcional)
                </label>
                <input
                  name="reference"
                  defaultValue={editingTest?.reference}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (separadas por vírgula)
                </label>
                <input
                  name="tags"
                  defaultValue={editingTest?.tags?.join(", ")}
                  placeholder="lca, joelho, gaveta"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Salvar Teste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Details Modal */}
      {selectedTest && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
              <div className="flex items-center gap-3">
                <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border border-blue-100">
                  {selectedTest.category}
                </span>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider border border-gray-200 px-2.5 py-1 rounded-md">
                  Teste da Clínica
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <FileTextIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSelectedTest(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-1">{selectedTest.name}</h2>
                <p className="text-gray-500 italic">{selectedTest.nameEn}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column - Images */}
                <div className="space-y-4">
                  <div className="aspect-video bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 font-medium">Imagem Principal</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 hover:border-gray-300 transition-colors cursor-pointer">
                      <FileTextIcon className="w-6 h-6 mb-2" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Posição Inicial
                      </span>
                    </div>
                    <div className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 hover:border-gray-300 transition-colors cursor-pointer">
                      <FileTextIcon className="w-6 h-6 mb-2" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Posição Final
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column - Details */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                      Protocolo de Execução
                    </h3>
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-700 leading-relaxed">
                      {selectedTest.execution}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <PlusIcon className="w-4 h-4 text-blue-500" />
                      Interpretação Positiva
                    </h3>
                    <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-sm text-blue-900 leading-relaxed italic">
                      {selectedTest.interpretation}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <FileTextIcon className="w-4 h-4 text-emerald-500" />
                      Leitura Clínica
                    </h3>
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                      <p className="text-sm text-emerald-900 mb-3">{selectedTest.purpose}</p>
                      <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                        Revisão Sistemática • Curadoria FisioFlow
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <FileTextIcon className="w-4 h-4" />
                      Referência Principal
                    </h3>
                    <div className="border border-gray-200 rounded-xl p-4 text-sm text-gray-600">
                      {selectedTest.reference}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-end gap-3 z-10">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors flex items-center gap-2">
                <FileTextIcon className="w-4 h-4" />
                Exportar PDF
              </button>
              <button className="px-6 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-black rounded-lg transition-colors">
                Adicionar ao Protocolo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
