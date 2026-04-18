"use client";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircleIcon,
  ClipboardListIcon,
  LinkIcon,
  MessageCircleIcon,
  PlusIcon,
} from "../../components/Icons";
import { useAuth } from "../../hooks/useAuth";
import { useSearchParams } from "../../hooks/useRouter";
import { db } from "../../lib/firebase";
import { whatsapp } from "../../services/whatsapp";

// ─── Public anamnese form (no auth) ─────────────────────────────────────────

function PublicAnamneseForm({ formId, patientId }: { formId: string; patientId: string }) {
  const [form, setForm] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoc(doc(db, "anamnese_forms", formId)).then((d) => {
      if (d.exists()) setForm({ id: d.id, ...d.data() });
      setLoading(false);
    });
  }, [formId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await addDoc(collection(db, "anamnese_responses"), {
      formId,
      patientId,
      answers,
      submittedAt: serverTimestamp(),
    });
    setSubmitted(true);
  }

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  if (!form)
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        Formulário não encontrado.
      </div>
    );
  if (submitted)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-50">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
          <CheckCircleIcon className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Anamnese enviada!</h2>
        <p className="text-slate-500 mt-2 text-sm">Suas respostas foram registradas. Obrigado!</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-md p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">{form.title}</h1>
          {form.description && <p className="text-slate-500 mt-1 text-sm">{form.description}</p>}
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {(form.fields || []).map((field: any, i: number) => (
            <div key={i} className="space-y-1">
              <label className="text-sm font-bold text-slate-700">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  required={field.required}
                  value={answers[field.id] || ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder={field.placeholder}
                />
              ) : field.type === "select" ? (
                <select
                  required={field.required}
                  value={answers[field.id] || ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="">Selecione...</option>
                  {(field.options || []).map((o: string) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || "text"}
                  required={field.required}
                  value={answers[field.id] || ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder={field.placeholder}
                />
              )}
            </div>
          ))}
          <button
            type="submit"
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            Enviar Anamnese
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Default template fields ────────────────────────────────────────────────

const DEFAULT_FIELDS = [
  {
    id: "chief_complaint",
    label: "Queixa principal",
    type: "textarea",
    required: true,
    placeholder: "Descreva seu principal problema...",
  },
  {
    id: "pain_duration",
    label: "Há quanto tempo sente este problema?",
    type: "text",
    required: true,
    placeholder: "Ex: 2 semanas, 3 meses...",
  },
  {
    id: "pain_scale",
    label: "Intensidade da dor (0-10)",
    type: "number",
    required: false,
    placeholder: "0 = sem dor, 10 = máxima",
  },
  {
    id: "previous_treatments",
    label: "Tratamentos anteriores",
    type: "textarea",
    required: false,
    placeholder: "Fisioterapia, cirurgias, medicamentos...",
  },
  {
    id: "comorbidities",
    label: "Doenças associadas",
    type: "text",
    required: false,
    placeholder: "Ex: diabetes, hipertensão...",
  },
  {
    id: "medications",
    label: "Medicamentos em uso",
    type: "textarea",
    required: false,
    placeholder: "Nome e dosagem...",
  },
  {
    id: "allergies",
    label: "Alergias",
    type: "text",
    required: false,
    placeholder: "Medicamentos, alimentos...",
  },
  {
    id: "goals",
    label: "O que espera do tratamento?",
    type: "textarea",
    required: false,
    placeholder: "Seus objetivos com a fisioterapia...",
  },
];

// ─── Manager page (requires auth) ───────────────────────────────────────────

function AnamneseManager() {
  const { profile } = useAuth();
  const [forms, setForms] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("Anamnese Inicial");
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.clinicId) return;
    Promise.all([
      getDocs(query(collection(db, "anamnese_forms"), where("clinicId", "==", profile.clinicId))),
      getDocs(query(collection(db, "patients"), where("clinicId", "==", profile.clinicId))),
    ]).then(([formsSnap, patientsSnap]) => {
      setForms(formsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setPatients(patientsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, [profile?.clinicId]);

  async function createForm() {
    if (!profile?.clinicId || !newTitle.trim()) return;
    setCreating(true);
    const ref = await addDoc(collection(db, "anamnese_forms"), {
      clinicId: profile.clinicId,
      title: newTitle,
      description: "Formulário de anamnese para novos pacientes",
      fields: DEFAULT_FIELDS,
      createdAt: serverTimestamp(),
    });
    setForms((prev) => [...prev, { id: ref.id, title: newTitle, fields: DEFAULT_FIELDS }]);
    setSelectedForm(ref.id);
    setCreating(false);
    toast.success("Formulário criado!");
  }

  function getLink(formId: string, patientId: string) {
    return `${window.location.origin}/anamnese?formId=${formId}&patientId=${patientId}`;
  }

  async function sendViaWhatsApp() {
    if (!selectedForm || !selectedPatient) return;
    const patient = patients.find((p) => p.id === selectedPatient);
    if (!patient?.phone) {
      toast.error("Paciente sem telefone cadastrado");
      return;
    }
    setSendingTo(selectedPatient);
    const link = getLink(selectedForm, selectedPatient);
    const msg = `Olá, ${patient.name.split(" ")[0]}! 📋 Por favor, preencha sua anamnese antes da consulta: ${link}`;
    try {
      await whatsapp.replyFreeText(patient.phone, msg);
      toast.success(`Anamnese enviada para ${patient.name.split(" ")[0]} via WhatsApp!`);
    } catch {
      toast.error("Erro ao enviar WhatsApp. Copie o link manualmente.");
    } finally {
      setSendingTo(null);
    }
  }

  function copyLink() {
    if (!selectedForm || !selectedPatient) return;
    const link = getLink(selectedForm, selectedPatient);
    navigator.clipboard.writeText(link);
    setCopiedLink(link);
    setTimeout(() => setCopiedLink(null), 2000);
    toast.success("Link copiado!");
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Anamnese Digital</h2>
        <p className="text-slate-500 mt-1">
          Crie formulários e envie por WhatsApp para pacientes preencherem antes da consulta.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Criar Formulário */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ClipboardListIcon className="w-5 h-5 text-slate-400" /> Formulários
          </h3>
          <div className="flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Nome do formulário"
            />
            <button
              onClick={createForm}
              disabled={creating || !newTitle.trim()}
              className="px-3 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              <PlusIcon className="w-4 h-4" /> Criar
            </button>
          </div>
          {loading ? (
            <p className="text-sm text-slate-400">Carregando...</p>
          ) : forms.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">
              Nenhum formulário criado ainda.
            </p>
          ) : (
            <div className="space-y-2">
              {forms.map((f) => (
                <div
                  key={f.id}
                  onClick={() => setSelectedForm(f.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedForm === f.id ? "border-primary bg-blue-50" : "border-slate-100 hover:border-slate-200"}`}
                >
                  <p className="font-bold text-sm text-slate-800">{f.title}</p>
                  <p className="text-xs text-slate-400">{(f.fields || []).length} campos</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Enviar para paciente */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <MessageCircleIcon className="w-5 h-5 text-slate-400" /> Enviar para Paciente
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Formulário
              </label>
              <select
                value={selectedForm || ""}
                onChange={(e) => setSelectedForm(e.target.value || null)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Selecione um formulário...</option>
                {forms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Paciente
              </label>
              <select
                value={selectedPatient || ""}
                onChange={(e) => setSelectedPatient(e.target.value || null)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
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

          {selectedForm && selectedPatient && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 font-mono break-all">
              {getLink(selectedForm, selectedPatient)}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={copyLink}
              disabled={!selectedForm || !selectedPatient}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-40"
            >
              <LinkIcon className="w-4 h-4" />
              {copiedLink ? "Copiado!" : "Copiar Link"}
            </button>
            <button
              onClick={sendViaWhatsApp}
              disabled={!selectedForm || !selectedPatient || !!sendingTo}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 transition-colors disabled:opacity-40"
            >
              <MessageCircleIcon className="w-4 h-4" />
              {sendingTo ? "Enviando..." : "WhatsApp"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page entry point ────────────────────────────────────────────────────────

export default function AnamnesePage() {
  const searchParams = useSearchParams();
  const formId = searchParams?.get("formId");
  const patientId = searchParams?.get("patientId");

  // Public form mode (patient filling)
  if (formId && patientId) {
    return <PublicAnamneseForm formId={formId} patientId={patientId} />;
  }

  // Manager mode (therapist)
  return <AnamneseManager />;
}
