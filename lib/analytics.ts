/**
 * FisioFlow — Firebase Analytics + Performance Monitoring
 *
 * Eventos customizados para rastrear ações clínicas e de negócio.
 * Performance traces para medir operações críticas.
 *
 * Custo: GRATUITO (Analytics ilimitado, Performance ilimitado)
 */

import { getAnalyticsInstance, getPerformanceInstance } from "@/lib/firebase";

// ─── Analytics — Eventos Customizados ───────────────────────────────────────

async function logAnalyticsEvent(name: string, params?: Record<string, unknown>) {
  const analytics = await getAnalyticsInstance();
  if (!analytics) return;

  const { logEvent } = await import("firebase/analytics");
  logEvent(analytics, name, params);
}

/**
 * Rastreia quando um agendamento é criado
 */
export function trackAppointmentCreated(params: {
  type: "presencial" | "telemedicina" | "avaliacao";
  therapistId: string;
}) {
  void logAnalyticsEvent("appointment_created", params);
}

/**
 * Rastreia quando uma evolução SOAP é salva
 */
export function trackSoapSaved(params: {
  hasAiAssist: boolean;
  hasImage: boolean;
  hasPainMap: boolean;
  evaScore: number;
}) {
  void logAnalyticsEvent("soap_saved", params);
}

/**
 * Rastreia quando o assistente de IA é utilizado
 */
export function trackAiUsed(params: {
  feature: "soap_suggest" | "chat" | "treatment_plan" | "image_analysis";
  model: string;
}) {
  void logAnalyticsEvent("ai_used", params);
}

/**
 * Rastreia quando um relatório é gerado
 */
export function trackReportGenerated(params: {
  type: "executive" | "clinical" | "attendance" | "financial" | "birthdays";
  format: "pdf" | "xlsx" | "screen";
}) {
  void logAnalyticsEvent("report_generated", params);
}

/**
 * Rastreia quando um paciente é cadastrado
 */
export function trackPatientCreated() {
  void logAnalyticsEvent("patient_created");
}

/**
 * Rastreia quando uma análise postural é concluída
 */
export function trackPosturalAnalysis(params: { hasLandmarks: boolean }) {
  void logAnalyticsEvent("postural_analysis_completed", params);
}

/**
 * Rastreia when uma prescrição de exercícios é criada
 */
export function trackPrescriptionCreated(params: { exerciseCount: number }) {
  void logAnalyticsEvent("prescription_created", params);
}

/**
 * Rastreia acesso a módulos para identificar os mais usados
 */
export function trackModuleViewed(moduleName: string) {
  void logAnalyticsEvent("module_viewed", { module: moduleName });
}

// ─── Performance Monitoring — Traces Customizados ───────────────────────────

/**
 * Retorna um trace de performance para medir operações críticas.
 * Uso:
 *   const t = startTrace('load_patient_profile');
 *   // ... operação ...
 *   t?.stop();
 */
export function startTrace(name: string) {
  let stopped = false;
  let currentTrace: { stop: () => void } | null = null;

  void (async () => {
    const perf = await getPerformanceInstance();
    if (!perf || stopped) return;

    const { trace } = await import("firebase/performance");
    const t = trace(perf, name);
    t.start();
    currentTrace = t;
  })();

  return {
    stop() {
      stopped = true;
      currentTrace?.stop();
    },
  };
}

/**
 * Mede o tempo de carregamento de um perfil de paciente
 */
export async function measureAsync<T>(traceName: string, fn: () => Promise<T>): Promise<T> {
  const t = startTrace(traceName);
  try {
    const result = await fn();
    t?.stop();
    return result;
  } catch (err) {
    t?.stop();
    throw err;
  }
}
