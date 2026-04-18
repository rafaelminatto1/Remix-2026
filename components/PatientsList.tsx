import { DownloadIcon, FileTextIcon as FilePdfIcon } from "lucide-react";
import type React from "react";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import type { Patient, PatientFormData } from "../types";
import { FileTextIcon, FilterIcon, PencilIcon, PlusIcon, TrashIcon, UsersIcon } from "./Icons";
import NewPatientModal from "./NewPatientModal";

// Helper for consistent tag colors
const getTagColor = (tag: string) => {
  const colors = [
    "bg-blue-50 text-blue-700 border-blue-100",
    "bg-purple-50 text-purple-700 border-purple-100",
    "bg-emerald-50 text-emerald-700 border-emerald-100",
    "bg-amber-50 text-amber-700 border-amber-100",
    "bg-rose-50 text-rose-700 border-rose-100",
    "bg-indigo-50 text-indigo-700 border-indigo-100",
    "bg-cyan-50 text-cyan-700 border-cyan-100",
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

interface PatientsListProps {
  onViewPatient?: (id: string) => void;
  onNewPatient?: () => void;
  initialStatus?: "all" | "active" | "inactive";
  lastUpdate?: number;
}

const PatientsList: React.FC<PatientsListProps> = ({
  onViewPatient,
  onNewPatient,
  initialStatus = "all",
  lastUpdate,
}) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">(initialStatus);

  const { profile } = useAuth();

  // Local Modal State for Editing
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (initialStatus) {
      setFilterStatus(initialStatus);
    }
  }, [initialStatus]);

  useEffect(() => {
    if (!profile?.clinicId) return;

    setLoading(true);
    const unsubscribe = api.patients.subscribe(profile.clinicId, (data) => {
      setPatients(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.clinicId]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Tem certeza que deseja excluir este paciente?")) {
      await api.patients.delete(id);
      toast.success("Paciente excluído com sucesso");
    }
  };

  const handleEdit = (e: React.MouseEvent, patient: Patient) => {
    e.stopPropagation();
    setEditingPatient(patient);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (data: PatientFormData) => {
    if (!profile?.clinicId) return;

    try {
      if (editingPatient) {
        await api.patients.update(editingPatient.id, {
          name: data.fullName,
          email: data.email,
          phone: data.phone,
          cpf: data.cpf,
          birthDate: data.birthDate,
        });
        toast.success("Paciente atualizado com sucesso");
      } else {
        await api.patients.create(profile.clinicId, {
          name: data.fullName,
          email: data.email,
          phone: data.phone,
          cpf: data.cpf,
          birthDate: data.birthDate,
        });
        toast.success("Paciente cadastrado com sucesso");
      }
      setIsModalOpen(false);
      setEditingPatient(null);
    } catch (_err) {
      toast.error("Erro ao salvar paciente");
    }
  };

  // Extract unique tags from all patients for the filter dropdown
  const allTags = Array.from(new Set(patients.flatMap((p) => p.tags || []))).sort();

  const filteredPatients = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return patients.filter((patient) => {
      const matchesSearch =
        patient.name.toLowerCase().includes(searchLower) ||
        patient.email?.toLowerCase().includes(searchLower);
      const isActive = patient.isActive;
      const matchesStatus =
        filterStatus === "all" || (filterStatus === "active" ? isActive : !isActive);
      const matchesTag = tagFilter === "" || patient.tags?.includes(tagFilter);

      return matchesSearch && matchesStatus && matchesTag;
    });
  }, [patients, searchTerm, filterStatus, tagFilter]);

  const exportToPDF = async () => {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();
    doc.text("Lista de Pacientes", 14, 15);

    const tableData = filteredPatients.map((p) => [
      p.name,
      p.cpf || "-",
      p.phone || "-",
      p.email || "-",
      p.isActive ? "Ativo" : "Inativo",
    ]);

    autoTable(doc, {
      head: [["Nome", "CPF", "Telefone", "Email", "Status"]],
      body: tableData,
      startY: 20,
    });

    doc.save("pacientes_fisioflow.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const exportToExcel = async () => {
    const XLSX = await import("xlsx");
    const worksheet = XLSX.utils.json_to_sheet(
      filteredPatients.map((p) => ({
        Nome: p.name,
        CPF: p.cpf || "",
        Telefone: p.phone || "",
        Email: p.email || "",
        "Data de Nascimento": p.birthDate ? new Date(p.birthDate).toLocaleDateString("pt-BR") : "",
        Status: p.isActive ? "Ativo" : "Inativo",
        Tags: p.tags?.join(", ") || "",
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pacientes");
    XLSX.writeFile(workbook, "pacientes_fisioflow.xlsx");
    toast.success("Excel exportado com sucesso!");
  };

  if (loading)
    return <div className="p-12 text-center text-slate-400">Carregando pacientes...</div>;

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-1">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-slate-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Buscar por nome, email ou CPF..."
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Smart Tag Filter Dropdown */}
          <div className="relative w-full sm:w-48">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FilterIcon className="h-4 w-4 text-slate-400" />
            </div>
            <select
              className="block w-full pl-9 pr-8 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 text-slate-600 text-sm focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer"
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
            >
              <option value="">Todas as Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            className="block w-full sm:w-auto pl-3 pr-8 py-2 border border-slate-200 rounded-lg leading-5 bg-white text-slate-600 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
          >
            <option value="all">Todos os Status</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>

          <button
            onClick={exportToPDF}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar PDF"
          >
            <FilePdfIcon className="w-5 h-5" />
          </button>
          <button
            onClick={exportToExcel}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Exportar Excel"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              setEditingPatient(null);
              onNewPatient ? onNewPatient() : setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition-colors shadow-sm whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4" />
            Novo Paciente
          </button>
        </div>
      </div>

      {/* Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Paciente
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Contato
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Categorias
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Financeiro
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider"
                >
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td
                    className="px-6 py-4 whitespace-nowrap cursor-pointer"
                    onClick={() => onViewPatient?.(patient.id)}
                  >
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                          {patient.name.charAt(0)}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-slate-900 group-hover:text-primary transition-colors">
                          {patient.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {patient.condition || "Sem diagnóstico"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{patient.phone}</div>
                    <div className="text-xs text-slate-500">{patient.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1 flex-wrap">
                      {patient.tags?.map((tag, i) => (
                        <span
                          key={i}
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getTagColor(tag)}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">
                      {patient.packageSessions ? (
                        <span className="text-emerald-600 font-medium">
                          {patient.packageSessions} sessões
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">Sem pacote</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        patient.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {patient.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onViewPatient?.(patient.id)}
                        className="text-slate-400 hover:text-primary p-1.5 rounded hover:bg-blue-50 transition-colors"
                        title="Ver Prontuário"
                      >
                        <FileTextIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleEdit(e, patient)}
                        className="text-slate-400 hover:text-amber-500 p-1.5 rounded hover:bg-amber-50 transition-colors"
                        title="Editar Dados"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, patient.id)}
                        className="text-slate-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-colors"
                        title="Excluir"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPatients.length === 0 && (
            <div className="p-8 text-center text-slate-500">
              <UsersIcon className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p>Nenhum paciente encontrado para os filtros selecionados.</p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredPatients.map((patient) => (
          <div
            key={patient.id}
            className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3"
            onClick={() => onViewPatient?.(patient.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold shrink-0">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{patient.name}</div>
                  <div className="text-xs text-slate-500">
                    {patient.condition || "Sem diagnóstico"}
                  </div>
                </div>
              </div>
              <span
                className={`px-2 py-1 text-[10px] font-bold rounded-full ${
                  patient.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {patient.isActive ? "Ativo" : "Inativo"}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-600">
              <div className="flex flex-col">
                <span>{patient.phone || "-"}</span>
                <span className="text-slate-400">{patient.email || "-"}</span>
              </div>
              <div className="flex flex-col items-end">
                {patient.packageSessions ? (
                  <span className="text-emerald-600 font-medium">
                    {patient.packageSessions} sessões
                  </span>
                ) : (
                  <span className="text-slate-400 text-xs">Sem pacote</span>
                )}
              </div>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-600 border-t border-slate-50 pt-2 mt-1">
              <div className="flex gap-1 flex-wrap flex-1">
                {patient.tags?.slice(0, 3).map((tag, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border ${getTagColor(tag)}`}
                  >
                    {tag}
                  </span>
                ))}
                {patient.tags && patient.tags.length > 3 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border bg-slate-50 text-slate-500 border-slate-100">
                    +{patient.tags.length - 3}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleEdit(e, patient)}
                  className="p-2 text-slate-400 hover:text-amber-500 bg-slate-50 rounded-lg"
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleDelete(e, patient.id)}
                  className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 rounded-lg"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {patient.tags && patient.tags.length > 0 && (
              <div className="flex gap-1 flex-wrap pt-2 border-t border-slate-50">
                {patient.tags.map((tag, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getTagColor(tag)}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {filteredPatients.length === 0 && (
          <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-100">
            <UsersIcon className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Nenhum paciente encontrado.</p>
          </div>
        )}
      </div>

      <NewPatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingPatient}
      />
    </div>
  );
};

export default PatientsList;
