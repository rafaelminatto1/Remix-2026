"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import type { StaffMember } from "../types";
import { MailIcon, MoreVerticalIcon, ShieldCheckIcon, TrashIcon, UserPlusIcon } from "./Icons";

const StaffManager = () => {
  const { profile } = useAuth();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [_isModalOpen, setIsModalOpen] = useState(false);
  const [_editingMember, _setEditingEditingMember] = useState<StaffMember | null>(null);

  const fetchStaff = async () => {
    if (!profile?.clinicId) return;
    setLoading(true);
    try {
      const data = await api.staff.list(profile.clinicId);
      setStaff(data);
    } catch (_e) {
      toast.error("Erro ao carregar equipe.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleDelete = async (id: string) => {
    if (confirm("Remover acesso deste colaborador?")) {
      await api.staff.delete(id);
      toast.success("Acesso removido.");
      fetchStaff();
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Administrador";
      case "physio":
        return "Fisioterapeuta";
      case "receptionist":
        return "Recepção";
      default:
        return role;
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-400">Carregando equipe...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheckIcon className="w-6 h-6 text-primary" />
            Gestão de Equipe
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Controle quem tem acesso ao sistema e quais são suas permissões.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
        >
          <UserPlusIcon className="w-4 h-4" /> Convidar Membro
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map((member) => (
          <div
            key={member.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-primary/30 transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg uppercase">
                  {member.name.substring(0, 2)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 leading-tight">{member.name}</h3>
                  <span className="text-[10px] font-black uppercase text-primary tracking-widest">
                    {getRoleLabel(member.role)}
                  </span>
                </div>
              </div>
              <div className="relative opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 hover:bg-slate-100 rounded-md text-slate-400">
                  <MoreVerticalIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MailIcon className="w-3.5 h-3.5" />
                {member.email}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${member.status === "active" ? "bg-emerald-500" : "bg-slate-300"}`}
                />
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  {member.status === "active" ? "Ativo agora" : "Inativo"}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button className="flex-1 py-2 text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors">
                Editar
              </button>
              <button
                onClick={() => handleDelete(member.id)}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {staff.length === 0 && (
        <div className="p-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          Nenhum colaborador cadastrado.
        </div>
      )}
    </div>
  );
};

export default StaffManager;
