import { useState } from "react";
import { CheckCircleIcon, FileTextIcon, PlusIcon, TagsIcon, TrashIcon, XIcon } from "./Icons";
import type { Task } from "./TaskBoard";

interface TaskModalProps {
  task: Task;
  onClose: () => void;
  onSave: (updatedTask: Task) => void;
}

export default function TaskModal({ task, onClose, onSave }: TaskModalProps) {
  const [editedTask, setEditedTask] = useState<Task>(task);
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [newPatient, setNewPatient] = useState("");
  const [showPatientAutocomplete, setShowPatientAutocomplete] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);

  const MOCK_PATIENTS = [
    "Rafael minatto de martino",
    "João Silva",
    "Maria Oliveira",
    "Carlos Souza",
    "Ana Costa",
    "Pedro Santos",
    "Sofia Almeida",
  ];

  const MOCK_ASSIGNEES = ["Dr. Pedro", "Dra. Sofia", "Dr. João", "Dra. Ana"];

  const filteredPatients = MOCK_PATIENTS.filter(
    (p) =>
      p.toLowerCase().includes(newPatient.toLowerCase()) && !editedTask.linkedPatients.includes(p)
  );
  const availableAssignees = MOCK_ASSIGNEES.filter((a) => !editedTask.assignees.includes(a));

  const handleSave = () => {
    onSave(editedTask);
    onClose();
  };

  const toggleChecklistItem = (checklistId: string, itemId: string) => {
    setEditedTask((prev) => ({
      ...prev,
      checklists: prev.checklists.map((c) =>
        c.id === checklistId
          ? {
              ...c,
              items: c.items.map((i) =>
                i.id === itemId ? { ...i, isCompleted: !i.isCompleted } : i
              ),
            }
          : c
      ),
    }));
  };

  const addChecklistItem = (checklistId: string) => {
    if (!newChecklistItem.trim()) return;
    setEditedTask((prev) => ({
      ...prev,
      checklists: prev.checklists.map((c) =>
        c.id === checklistId
          ? {
              ...c,
              items: [
                ...c.items,
                { id: `ci-${Date.now()}`, text: newChecklistItem, isCompleted: false },
              ],
            }
          : c
      ),
    }));
    setNewChecklistItem("");
  };

  const removeChecklistItem = (checklistId: string, itemId: string) => {
    setEditedTask((prev) => ({
      ...prev,
      checklists: prev.checklists.map((c) =>
        c.id === checklistId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c
      ),
    }));
  };

  const addPatient = (patientName?: string) => {
    const nameToAdd = patientName || newPatient.trim();
    if (!nameToAdd) return;
    if (!editedTask.linkedPatients.includes(nameToAdd)) {
      setEditedTask((prev) => ({
        ...prev,
        linkedPatients: [...prev.linkedPatients, nameToAdd],
      }));
    }
    setNewPatient("");
    setShowPatientAutocomplete(false);
  };

  const addAssignee = (assignee: string) => {
    if (!editedTask.assignees.includes(assignee)) {
      setEditedTask((prev) => ({
        ...prev,
        assignees: [...prev.assignees, assignee],
      }));
    }
    setShowAssigneeDropdown(false);
  };

  const removePatient = (patient: string) => {
    setEditedTask((prev) => ({
      ...prev,
      linkedPatients: prev.linkedPatients.filter((p) => p !== patient),
    }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-100">
          <div className="flex-1 pr-4">
            <input
              type="text"
              value={editedTask.title}
              onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
              className="text-2xl font-black text-slate-900 w-full outline-none border-b-2 border-transparent focus:border-primary transition-colors bg-transparent"
              placeholder="Título da Tarefa"
            />
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              Na coluna{" "}
              <span className="font-bold text-slate-700 underline decoration-slate-300">
                {editedTask.columnId}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8 custom-scrollbar">
          {/* Main Content (Left) */}
          <div className="flex-1 space-y-8">
            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
                <FileTextIcon className="w-4 h-4" /> Descrição
              </h3>
              <textarea
                value={editedTask.description || ""}
                onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
                placeholder="Adicione uma descrição mais detalhada..."
                className="w-full min-h-[100px] p-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y"
              />
            </div>

            {/* Checklists */}
            {editedTask.checklists.map((checklist) => {
              const completedCount = checklist.items.filter((i) => i.isCompleted).length;
              const totalCount = checklist.items.length;
              const progress =
                totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

              return (
                <div key={checklist.id}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4" /> {checklist.title}
                    </h3>
                    <button
                      onClick={() =>
                        setEditedTask((prev) => ({
                          ...prev,
                          checklists: prev.checklists.filter((c) => c.id !== checklist.id),
                        }))
                      }
                      className="text-xs text-slate-400 hover:text-red-500 font-medium"
                    >
                      Excluir
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-bold text-slate-500 w-8">{progress}%</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${progress === 100 ? "bg-emerald-500" : "bg-primary"}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-2 mb-3">
                    {checklist.items.map((item) => (
                      <div key={item.id} className="flex items-start gap-3 group">
                        <button
                          onClick={() => toggleChecklistItem(checklist.id, item.id)}
                          className={`mt-0.5 shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${item.isCompleted ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300 hover:border-primary"}`}
                        >
                          {item.isCompleted && <CheckCircleIcon className="w-3 h-3" />}
                        </button>
                        <span
                          className={`text-sm flex-1 ${item.isCompleted ? "line-through text-slate-400" : "text-slate-700"}`}
                        >
                          {item.text}
                        </span>
                        <button
                          onClick={() => removeChecklistItem(checklist.id, item.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-opacity"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Item */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Adicionar um item..."
                      value={newChecklistItem}
                      onChange={(e) => setNewChecklistItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addChecklistItem(checklist.id);
                      }}
                      className="flex-1 text-sm p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-primary"
                    />
                    <button
                      onClick={() => addChecklistItem(checklist.id)}
                      className="px-3 py-2 bg-slate-100 text-slate-600 text-sm font-bold rounded-lg hover:bg-slate-200"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sidebar (Right) */}
          <div className="w-full md:w-64 shrink-0 space-y-6">
            {/* Actions */}
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Adicionar ao Cartão
              </h4>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    const newChecklist = {
                      id: `c-${Date.now()}`,
                      title: "Novo Checklist",
                      items: [],
                    };
                    setEditedTask((prev) => ({
                      ...prev,
                      checklists: [...prev.checklists, newChecklist],
                    }));
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
                >
                  <CheckCircleIcon className="w-4 h-4" /> Checklist
                </button>

                {/* Etiquetas Dropdown (Simulated) */}
                <div className="relative group">
                  <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors">
                    <TagsIcon className="w-4 h-4" /> Etiquetas
                  </button>
                  <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg p-2 hidden group-hover:block z-10">
                    <div className="text-xs font-bold text-slate-500 mb-2 px-1">Cores</div>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { color: "bg-blue-100 text-blue-700", label: "Relatório" },
                        { color: "bg-amber-100 text-amber-700", label: "Compras" },
                        { color: "bg-emerald-100 text-emerald-700", label: "Urgente" },
                        { color: "bg-purple-100 text-purple-700", label: "Clínico" },
                      ].map((preset) => (
                        <button
                          key={preset.color}
                          onClick={() => {
                            if (!editedTask.labels.find((l) => l.color === preset.color)) {
                              setEditedTask((prev) => ({
                                ...prev,
                                labels: [
                                  ...prev.labels,
                                  {
                                    id: `l-${Date.now()}`,
                                    text: preset.label,
                                    color: preset.color,
                                  },
                                ],
                              }));
                            }
                          }}
                          className={`h-6 rounded ${preset.color} hover:opacity-80 transition-opacity`}
                          title={preset.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Datas Input */}
                <div className="relative">
                  <input
                    type="date"
                    value={editedTask.dueDate || ""}
                    onChange={(e) =>
                      setEditedTask((prev) => ({ ...prev, dueDate: e.target.value }))
                    }
                    className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors outline-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Current Labels */}
            {editedTask.labels.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Etiquetas Atuais
                </h4>
                <div className="flex flex-wrap gap-1">
                  {editedTask.labels.map((label) => (
                    <span
                      key={label.id}
                      className={`text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1 ${label.color}`}
                    >
                      {label.text}
                      <button
                        onClick={() =>
                          setEditedTask((prev) => ({
                            ...prev,
                            labels: prev.labels.filter((l) => l.id !== label.id),
                          }))
                        }
                        className="hover:opacity-70"
                      >
                        <XIcon className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Linked Patients */}
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Pacientes Vinculados
              </h4>
              <div className="flex flex-wrap gap-2 mb-3">
                {editedTask.linkedPatients.map((patient) => (
                  <span
                    key={patient}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-50 text-purple-700 px-2 py-1 rounded-md border border-purple-100"
                  >
                    @{patient}
                    <button
                      onClick={() => removePatient(patient)}
                      className="hover:text-purple-900 ml-1"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="relative flex gap-2">
                <input
                  type="text"
                  placeholder="Buscar paciente..."
                  value={newPatient}
                  onChange={(e) => {
                    setNewPatient(e.target.value);
                    setShowPatientAutocomplete(true);
                  }}
                  onFocus={() => setShowPatientAutocomplete(true)}
                  onBlur={() => setTimeout(() => setShowPatientAutocomplete(false), 200)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addPatient();
                  }}
                  className="flex-1 text-sm p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-primary"
                />
                <button
                  onClick={() => addPatient()}
                  className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>

                {/* Autocomplete Dropdown */}
                {showPatientAutocomplete && filteredPatients.length > 0 && (
                  <div className="absolute top-full left-0 mt-1 w-[calc(100%-40px)] bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto z-20">
                    {filteredPatients.map((p) => (
                      <button
                        key={p}
                        onClick={() => addPatient(p)}
                        className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Assignees */}
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Responsáveis
              </h4>
              <div className="flex flex-wrap gap-2 relative">
                {editedTask.assignees.map((assignee) => (
                  <div
                    key={assignee}
                    className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg"
                  >
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold">
                      {assignee.charAt(0)}
                    </div>
                    <span className="text-xs font-medium text-slate-700">{assignee}</span>
                    <button
                      onClick={() =>
                        setEditedTask((prev) => ({
                          ...prev,
                          assignees: prev.assignees.filter((a) => a !== assignee),
                        }))
                      }
                      className="text-slate-400 hover:text-red-500 ml-1"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <div className="relative">
                  <button
                    onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
                    className="w-8 h-8 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary transition-colors bg-slate-50"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>

                  {showAssigneeDropdown && availableAssignees.length > 0 && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto z-20">
                      {availableAssignees.map((a) => (
                        <button
                          key={a}
                          onClick={() => addAssignee(a)}
                          className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                            {a.charAt(0)}
                          </div>
                          {a}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-colors"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
}
