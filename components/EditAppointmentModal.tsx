import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useRouter } from "../hooks/useRouter";
import { api } from "../services/api";
import type { Appointment } from "../types";
import { getGoogleCalendarLink, getOutlookCalendarLink } from "../utils/calendarUtils";
import {
  CalendarIcon,
  CheckIcon,
  FileTextIcon,
  GoogleIcon,
  MicrosoftIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from "./Icons";

const PHYSIOS = [
  { id: "t1", name: "Dr. Pedro" },
  { id: "t2", name: "Dra. Sofia" },
  { id: "t3", name: "Dr. João" },
  { id: "t4", name: "Dra. Ana" },
];

const TREATMENTS = [
  "Fisioterapia Desportiva",
  "Fisioterapia Pós-Op",
  "Pilates",
  "Reabilitação",
  "Osteopatia",
  "Avaliação",
  "Neurofuncional",
  "Bloqueio",
];

const STATUS_OPTIONS = [
  { value: "scheduled", label: "Agendado" },
  { value: "confirmed", label: "Confirmado" },
  { value: "evaluation", label: "Avaliação" },
  { value: "completed", label: "Realizado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "no_show", label: "No-Show" },
  { value: "pending", label: "Pendente" },
  { value: "blocked", label: "Bloqueado" },
];

const editAppointmentSchema = z
  .object({
    id: z.string(),
    patientId: z.string().optional(),
    patientName: z.string().optional(),
    physioId: z.string().optional().or(z.literal("")),
    date: z.string().min(1, "Data é obrigatória"),
    time: z.string().min(1, "Horário é obrigatório"),
    duration: z.string(),
    type: z.string().min(1, "Tipo de atendimento é obrigatório"),
    status: z.enum([
      "scheduled",
      "confirmed",
      "completed",
      "cancelled",
      "no_show",
      "pending",
      "evaluation",
      "blocked",
    ]),
    notes: z.string().optional(),
    isPaid: z.boolean().optional(),
    paymentType: z.enum(["avulso", "pacote"]).optional(),
    sessionValue: z.number().optional(),
    paymentMethod: z.enum(["pix", "dinheiro", "debito", "credito"]).optional(),
    installments: z.number().min(1).max(6).optional(),
    packageSessions: z.number().min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.type !== "Bloqueio" && (!data.patientName || data.patientName.length < 3)) {
        return false;
      }
      return true;
    },
    {
      message: "Nome do paciente é obrigatório",
      path: ["patientName"],
    }
  );

type EditAppointmentFormData = z.infer<typeof editAppointmentSchema>;

interface EditAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onSubmit: (data: any) => void;
  onDelete?: (id: string) => void;
}

const EditAppointmentModal: React.FC<EditAppointmentModalProps> = ({
  isOpen,
  onClose,
  appointment,
  onSubmit,
  onDelete,
}) => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    getValues,
    watch,
  } = useForm<EditAppointmentFormData>({
    resolver: zodResolver(editAppointmentSchema),
  });

  const selectedStatus = watch("status");
  const selectedType = watch("type");
  const isPaid = watch("isPaid");
  const paymentType = watch("paymentType");
  const paymentMethod = watch("paymentMethod");

  const [isFinancialConfirmed, setIsFinancialConfirmed] = React.useState(false);

  // Lógica crítica: Verifica se é Avaliação pelo Tipo OU pelo Status
  const isEvaluation = selectedType === "Avaliação" || selectedStatus === "evaluation";

  useEffect(() => {
    if (appointment) {
      const startDate = new Date(appointment.startTime);
      const dateStr = startDate.toISOString().split("T")[0];
      const timeStr = startDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      reset({
        id: appointment.id,
        patientId: appointment.patientId,
        patientName: appointment.patientName,
        physioId: appointment.therapistId || "",
        date: dateStr,
        time: timeStr,
        duration: appointment.duration.toString(),
        type: appointment.type || "",
        status: appointment.status,
        notes: appointment.notes || "",
        isPaid: appointment.isPaid || false,
        paymentType: appointment.paymentType || "avulso",
        sessionValue: appointment.sessionValue || 180,
        paymentMethod: appointment.paymentMethod || "pix",
        installments: 1,
        packageSessions: 10,
      });
      setIsFinancialConfirmed(false);
    }
  }, [appointment, reset]);

  // Auto-fill value logic for packages
  useEffect(() => {
    if (paymentType === "pacote") {
      if (paymentMethod === "pix" || paymentMethod === "dinheiro") {
        reset({ ...getValues(), sessionValue: 1600 });
      } else if (paymentMethod === "credito" || paymentMethod === "debito") {
        reset({ ...getValues(), sessionValue: 1700 });
      }
    }
  }, [paymentType, paymentMethod, reset, getValues]);

  const handleSyncCalendar = (type: "google" | "outlook") => {
    const data = getValues();
    const startDate = new Date(`${data.date}T${data.time}`);
    const endDate = new Date(startDate.getTime() + parseInt(data.duration, 10) * 60000);
    const physioName = PHYSIOS.find((p) => p.id === data.physioId)?.name || "Fisioterapeuta";

    const eventDetails = {
      title: `Sessão FisioFlow: ${data.patientName} - ${data.type}`,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      description: `Atendimento com ${physioName}. Status: ${data.status}. Observações: ${data.notes || "Nenhuma"}.`,
      location: "Clínica FisioFlow",
    };

    const link =
      type === "google"
        ? getGoogleCalendarLink(eventDetails)
        : getOutlookCalendarLink(eventDetails);

    window.open(link, "_blank");
  };

  const handleStartClinicalAction = () => {
    if (appointment?.patientId) {
      onClose();
      if (isEvaluation) {
        // Redireciona para o Motor de Avaliação com template padrão (LCA mockado para demo)
        router.push(`/assessments/new?patientId=${appointment.patientId}&templateId=lca-post-op`);
      } else {
        // Redireciona para Evolução SOAP padrão
        router.push(`/patients/${appointment.patientId}/evolution`);
      }
    } else {
      toast.error("Erro: ID do paciente não encontrado para este agendamento.");
    }
  };
  if (!isOpen || !appointment) return null;

  const handleFormSubmit = async (data: EditAppointmentFormData) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const finalData = {
      ...data,
      patientName: data.type === "Bloqueio" ? "Bloqueio" : data.patientName || "",
    };

    onSubmit(finalData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-white border-b border-slate-100 p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Editar Agendamento</h2>
              <p className="text-xs text-slate-500">ID: {appointment.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-50 rounded-full"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
          <form
            id="edit-appointment-form"
            onSubmit={handleSubmit(handleFormSubmit)}
            className="space-y-5"
          >
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => handleSyncCalendar("google")}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <GoogleIcon className="w-4 h-4" /> Sync Google
              </button>
              <button
                type="button"
                onClick={() => handleSyncCalendar("outlook")}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <MicrosoftIcon className="w-4 h-4" /> Sync Outlook
              </button>
            </div>

            {watch("type") !== "Bloqueio" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Nome do Paciente <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    {...register("patientName")}
                    className={`w-full pl-10 pr-3 py-2.5 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.patientName ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                    placeholder="Buscar paciente..."
                  />
                  <UsersIcon className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                </div>
                {errors.patientName && (
                  <p className="text-xs text-red-500 mt-1 font-medium">
                    {errors.patientName.message}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Fisioterapeuta
                </label>
                <select
                  {...register("physioId")}
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.physioId ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                >
                  <option value="">Não selecionado</option>
                  {PHYSIOS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {errors.physioId && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.physioId.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("status")}
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium transition-all
                        ${errors.status ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}
                        ${
                          selectedStatus === "cancelled"
                            ? "bg-red-50 text-red-700"
                            : selectedStatus === "confirmed"
                              ? "bg-emerald-50 text-emerald-700"
                              : selectedStatus === "evaluation"
                                ? "bg-purple-50 text-purple-700"
                                : selectedStatus === "blocked"
                                  ? "bg-slate-200 text-slate-700"
                                  : "bg-white text-slate-700"
                        }
                      `}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.status.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Tipo de Atendimento <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("type")}
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.type ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                >
                  <option value="">Selecione...</option>
                  {TREATMENTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors.type && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.type.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Duração <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("duration")}
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.duration ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                >
                  <option value="30">30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">60 min</option>
                  <option value="90">90 min</option>
                </select>
                {errors.duration && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.duration.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Data <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  {...register("date")}
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.date ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                />
                {errors.date && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.date.message}</p>
                )}
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                  Horário <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  {...register("time")}
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${errors.time ? "border-red-500 ring-1 ring-red-500" : "border-slate-200"}`}
                />
                {errors.time && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.time.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Observações</label>
              <textarea
                {...register("notes")}
                rows={3}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none placeholder:text-slate-400"
                placeholder="Instruções adicionais..."
              />
            </div>

            {/* Seção Financeira */}
            {watch("type") !== "Bloqueio" && (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 bg-slate-50 flex items-center justify-between border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold tracking-wider text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded uppercase">
                        Financeiro
                      </span>
                      <span
                        className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded uppercase ${isPaid ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}
                      >
                        {isPaid ? "Pago" : "Pendente"}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800">Sessão Paga</h4>
                    <p className="text-xs text-slate-500">
                      {isPaid
                        ? "Pagamento registrado e pronto para conferência."
                        : "Pagamento ainda não registrado."}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" {...register("isPaid")} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {isPaid && (
                  <div className="p-4 space-y-4 bg-white">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Como foi o pagamento?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label
                          className={`border rounded-xl p-3 cursor-pointer transition-all flex flex-col items-center text-center gap-2 ${paymentType === "avulso" ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" : "border-slate-200 hover:border-indigo-300"}`}
                        >
                          <input
                            type="radio"
                            value="avulso"
                            {...register("paymentType")}
                            className="hidden"
                          />
                          <span className="text-[10px] font-bold tracking-wider text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded uppercase">
                            Imediato
                          </span>
                          <span className="text-2xl">💵</span>
                          <div>
                            <div className="text-sm font-bold text-slate-800">Avulso</div>
                            <div className="text-[10px] text-slate-500 leading-tight mt-1">
                              Cobrança direta da sessão atual
                            </div>
                          </div>
                        </label>
                        <label
                          className={`border rounded-xl p-3 cursor-pointer transition-all flex flex-col items-center text-center gap-2 ${paymentType === "pacote" ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" : "border-slate-200 hover:border-indigo-300"}`}
                        >
                          <input
                            type="radio"
                            value="pacote"
                            {...register("paymentType")}
                            className="hidden"
                          />
                          <span className="text-[10px] font-bold tracking-wider text-blue-600 bg-blue-100 px-2 py-0.5 rounded uppercase">
                            Fidelizado
                          </span>
                          <span className="text-2xl">📦</span>
                          <div>
                            <div className="text-sm font-bold text-slate-800">Pagou pacote</div>
                            <div className="text-[10px] text-slate-500 leading-tight mt-1">
                              Consome saldo já contratado
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {paymentType === "pacote" && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          Quantas sessões o pacote tem?
                        </label>
                        <input
                          type="number"
                          {...register("packageSessions", { valueAsNumber: true })}
                          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                          placeholder="Ex: 10"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        {paymentType === "pacote" ? "Valor do Pacote (R$)" : "Valor da Sessão (R$)"}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-400 text-sm font-medium bg-slate-100 px-2 rounded">
                          R$
                        </span>
                        <input
                          type="number"
                          {...register("sessionValue", { valueAsNumber: true })}
                          className="w-full pl-14 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                          placeholder={paymentType === "pacote" ? "Ex: 1700" : "180"}
                        />
                      </div>
                      {paymentType === "avulso" && (
                        <p className="text-[10px] text-slate-500 mt-1.5">
                          Referência rápida: pacote R$ 170/sessão, avulso R$ 180/sessão.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Forma de Pagamento
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {["pix", "dinheiro", "debito", "credito"].map((method) => (
                          <label
                            key={method}
                            className={`border rounded-lg p-2 cursor-pointer transition-all flex flex-col items-center justify-center gap-1 ${watch("paymentMethod") === method ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" : "border-slate-200 hover:border-indigo-300"}`}
                          >
                            <input
                              type="radio"
                              value={method}
                              {...register("paymentMethod")}
                              className="hidden"
                            />
                            <span className="text-lg">
                              {method === "pix"
                                ? "📲"
                                : method === "dinheiro"
                                  ? "💵"
                                  : method === "debito"
                                    ? "💳"
                                    : "💳"}
                            </span>
                            <span className="text-[10px] font-medium text-slate-700 capitalize">
                              {method}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {watch("paymentMethod") === "credito" && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          Parcelamento (Máx 6x)
                        </label>
                        <select
                          {...register("installments", { valueAsNumber: true })}
                          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                        >
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <option key={num} value={num}>
                              {num}x {num === 1 ? "à vista" : "sem juros"}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="pt-2">
                      {isFinancialConfirmed ? (
                        <div className="w-full py-2.5 bg-emerald-100 text-emerald-700 text-sm font-bold rounded-lg flex items-center justify-center gap-2">
                          <CheckIcon className="w-4 h-4" /> Movimentação Registrada
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const data = getValues();
                            const paymentDetails =
                              data.paymentType === "pacote"
                                ? `Pacote de ${data.packageSessions} sessões (R$${data.sessionValue}) no ${data.paymentMethod} ${data.paymentMethod === "credito" ? `em ${data.installments}x` : ""}`
                                : `Avulso R$${data.sessionValue} no ${data.paymentMethod} ${data.paymentMethod === "credito" ? `em ${data.installments}x` : ""}`;

                            // Save to CashFlow
                            try {
                              const saved = localStorage.getItem("fisioflow_cashflow");
                              let entries = [];
                              if (saved) {
                                entries = JSON.parse(saved);
                              }

                              const newEntry = {
                                id: Date.now().toString(),
                                date: data.date,
                                desc: `Recebimento - ${data.patientName || "Paciente"} (${paymentDetails})`,
                                in: data.sessionValue || 0,
                                out: 0,
                                balance: 0,
                                category: "Receita",
                                patientId: appointment.patientId,
                                patientName: data.patientName,
                              };

                              entries.push(newEntry);
                              localStorage.setItem("fisioflow_cashflow", JSON.stringify(entries));
                            } catch (_e) {}

                            toast.success("Movimentação Financeira Confirmada!", {
                              description: `Data: ${data.date} às ${data.time} | ${paymentDetails}`,
                            });
                            setIsFinancialConfirmed(true);
                          }}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                        >
                          <CheckIcon className="w-4 h-4" /> Confirmar Movimentação Financeira
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row justify-between items-center gap-3">
          <div className="w-full sm:w-auto flex gap-2">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={onClose}
            >
              Fechar
            </button>
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              onClick={async () => {
                if (confirm("Tem certeza que deseja excluir este agendamento?")) {
                  if (onDelete && appointment) {
                    onDelete(appointment.id);
                  } else {
                    try {
                      await api.appointments.delete(appointment?.id);
                      toast.success("Agendamento excluído com sucesso!");
                      onClose();
                      window.location.reload();
                    } catch (_error) {
                      toast.error("Erro ao excluir agendamento");
                    }
                  }
                }
              }}
            >
              Excluir
            </button>
          </div>

          <div className="w-full sm:w-auto flex gap-3">
            {/* Dynamic Action Button */}
            {watch("type") !== "Bloqueio" && (
              <button
                type="button"
                onClick={handleStartClinicalAction}
                className={`flex-1 sm:flex-none px-4 py-2 text-white text-sm font-semibold rounded-lg transition-all shadow-sm flex items-center justify-center gap-2
                    ${isEvaluation ? "bg-purple-600 hover:bg-purple-700" : "bg-emerald-600 hover:bg-emerald-700"}
                `}
                title={isEvaluation ? "Ir para tela de avaliação" : "Ir para tela de evolução"}
              >
                {isEvaluation ? (
                  <SparklesIcon className="w-4 h-4" />
                ) : (
                  <FileTextIcon className="w-4 h-4" />
                )}
                <span className="whitespace-nowrap">
                  {isEvaluation ? "Iniciar Avaliação" : "Iniciar Evolução"}
                </span>
              </button>
            )}

            <button
              type="submit"
              form="edit-appointment-form"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none px-6 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                "Salvando..."
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" />
                  {watch("type") === "Bloqueio" ? "Salvar Bloqueio" : "Salvar"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditAppointmentModal;
