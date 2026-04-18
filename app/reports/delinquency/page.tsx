"use client";

import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircleIcon, MessageCircleIcon } from "../../../components/Icons";
import { useAuth } from "../../../hooks/useAuth";
import { db } from "../../../lib/firebase";
import { whatsapp } from "../../../services/whatsapp";

interface DelinquentPatient {
  id: string;
  name: string;
  phone: string;
  email: string;
  packageSessions: number;
  pendingAmount: number;
  lastAppointment?: string;
  type: "package_expired" | "pending_payment" | "both";
}

export default function DelinquencyReportPage() {
  const { profile } = useAuth();
  const [patients, setPatients] = useState<DelinquentPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "package_expired" | "pending_payment">("all");

  useEffect(() => {
    if (!profile?.clinicId) return;
    loadDelinquents();
  }, [profile?.clinicId, loadDelinquents]);

  async function loadDelinquents() {
    setLoading(true);
    try {
      const clinicId = profile?.clinicId;

      // Pacientes com pacotes zerados ou negativos
      const patientsSnap = await getDocs(
        query(collection(db, "patients"), where("clinicId", "==", clinicId))
      );

      // Agendamentos pagos pendentes
      const pendingApptsSnap = await getDocs(
        query(
          collection(db, "appointments"),
          where("clinicId", "==", clinicId),
          where("status", "==", "completed"),
          where("isPaid", "==", false)
        )
      );

      // Agrupar valores pendentes por paciente
      const pendingByPatient: Record<string, number> = {};
      pendingApptsSnap.docs.forEach((d) => {
        const data = d.data();
        if (data.patientId && data.sessionValue) {
          pendingByPatient[data.patientId] =
            (pendingByPatient[data.patientId] || 0) + data.sessionValue;
        }
      });

      const delinquents: DelinquentPatient[] = [];

      patientsSnap.docs.forEach((d) => {
        const p = { id: d.id, ...d.data() } as any;
        const packageExpired = typeof p.packageSessions === "number" && p.packageSessions <= 0;
        const pendingAmount = pendingByPatient[d.id] || 0;

        if (!packageExpired && pendingAmount === 0) return;

        let type: DelinquentPatient["type"] = "pending_payment";
        if (packageExpired && pendingAmount > 0) type = "both";
        else if (packageExpired) type = "package_expired";

        delinquents.push({
          id: d.id,
          name: p.name || "",
          phone: p.phone || "",
          email: p.email || "",
          packageSessions: p.packageSessions ?? 0,
          pendingAmount,
          type,
        });
      });

      setPatients(delinquents.sort((a, b) => b.pendingAmount - a.pendingAmount));
    } catch (_e) {
      toast.error("Erro ao carregar relatório");
    } finally {
      setLoading(false);
    }
  }

  async function sendWhatsAppReminder(patient: DelinquentPatient) {
    if (!patient.phone) {
      toast.error("Paciente sem telefone cadastrado");
      return;
    }
    setSending(patient.id);
    try {
      const msg =
        patient.type === "package_expired"
          ? `Olá, ${patient.name.split(" ")[0]}! Seu pacote de sessões foi finalizado. Entre em contato para renovar e continuar seu tratamento. 💪`
          : patient.type === "pending_payment"
            ? `Olá, ${patient.name.split(" ")[0]}! Identificamos um valor pendente de R$ ${patient.pendingAmount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} em aberto. Por favor, regularize para continuar seu tratamento.`
            : `Olá, ${patient.name.split(" ")[0]}! Seu pacote foi finalizado e há um valor de R$ ${patient.pendingAmount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} pendente. Entre em contato para regularizar.`;

      await whatsapp.replyFreeText(patient.phone, msg);
      toast.success(`Mensagem enviada para ${patient.name.split(" ")[0]}`);
    } catch {
      toast.error("Erro ao enviar mensagem");
    } finally {
      setSending(null);
    }
  }

  const filtered =
    filter === "all" ? patients : patients.filter((p) => p.type === filter || p.type === "both");
  const totalPending = patients.reduce((s, p) => s + p.pendingAmount, 0);
  const packageExpiredCount = patients.filter(
    (p) => p.type === "package_expired" || p.type === "both"
  ).length;
  const pendingPaymentCount = patients.filter(
    (p) => p.type === "pending_payment" || p.type === "both"
  ).length;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Relatório de Inadimplência</h2>
        <p className="text-slate-500 mt-1">Pacotes vencidos e pagamentos pendentes.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Total em Aberto
          </p>
          <p className="text-2xl font-black text-red-600">
            R$ {totalPending.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Pacotes Vencidos
          </p>
          <p className="text-2xl font-black text-amber-600">{packageExpiredCount}</p>
          <p className="text-xs text-slate-400 mt-1">pacientes</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Pag. Pendente
          </p>
          <p className="text-2xl font-black text-orange-600">{pendingPaymentCount}</p>
          <p className="text-xs text-slate-400 mt-1">pacientes</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        {[
          { key: "all", label: "Todos" },
          { key: "package_expired", label: "Pacote Vencido" },
          { key: "pending_payment", label: "Pag. Pendente" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${filter === f.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Carregando...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircleIcon className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <p className="font-bold text-slate-700">Nenhuma inadimplência encontrada</p>
            <p className="text-sm text-slate-400 mt-1">Todos os pacientes estão em dia!</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Paciente
                </th>
                <th className="text-left p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Situação
                </th>
                <th className="text-right p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Valor Pendente
                </th>
                <th className="text-right p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Sessões Restantes
                </th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0">
                        {p.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                        <p className="text-xs text-slate-400">{p.phone || "Sem telefone"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {p.type === "both" ? (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                        Pacote + Pag.
                      </span>
                    ) : p.type === "package_expired" ? (
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                        Pacote Vencido
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-full">
                        Pag. Pendente
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {p.pendingAmount > 0 ? (
                      <span className="font-bold text-red-600">
                        R$ {p.pendingAmount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <span
                      className={`font-bold ${p.packageSessions <= 0 ? "text-amber-600" : "text-slate-700"}`}
                    >
                      {p.packageSessions}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => sendWhatsAppReminder(p)}
                      disabled={sending === p.id || !p.phone}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
                    >
                      <MessageCircleIcon className="w-3.5 h-3.5" />
                      {sending === p.id ? "Enviando..." : "WhatsApp"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
