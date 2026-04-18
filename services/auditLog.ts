import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type AuditAction =
  // Pacientes
  | "patient.create"
  | "patient.update"
  | "patient.delete"
  | "patient.view"
  // Agendamentos
  | "appointment.create"
  | "appointment.cancel"
  | "appointment.reschedule"
  | "appointment.complete"
  // Evoluções clínicas
  | "evolution.create"
  | "evolution.update"
  | "evolution.delete"
  // Avaliações
  | "assessment.create"
  | "assessment.update"
  | "assessment.delete"
  // Documentos
  | "document.upload"
  | "document.download"
  | "document.delete"
  // Usuários
  | "user.login"
  | "user.logout"
  | "user.password_reset"
  | "user.role_change"
  // Financeiro
  | "financial.transaction_create"
  | "financial.transaction_delete"
  | "financial.report_view"
  // Exportações
  | "export.pdf"
  | "export.excel"
  | "export.csv"
  // AI
  | "ai.scribe_used"
  | "ai.analysis_requested"
  | "ai.postural_analysis"
  // Configurações
  | "settings.update"
  | "security.access_denied";

export interface AuditEntry {
  action: AuditAction;
  userId: string;
  clinicId: string;
  resourceId?: string;
  resourceType?: string;
  details?: Record<string, unknown>;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await addDoc(collection(db, "audit_logs"), {
      ...entry,
      timestamp: serverTimestamp(),
      userAgent: navigator.userAgent,
      url: window.location.pathname,
    });
  } catch (_err) {}
}

export async function logBulk(entries: AuditEntry[]): Promise<void> {
  await Promise.allSettled(entries.map(logAudit));
}
