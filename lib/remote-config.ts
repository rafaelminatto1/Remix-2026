/**
 * FisioFlow — Firebase Remote Config
 *
 * Feature flags e configurações remotas sem redeploy.
 * Permite ativar/desativar funcionalidades por segmento de usuário.
 *
 * Custo: GRATUITO (ilimitado — até 3.000 parâmetros por projeto)
 *
 * Como usar no Firebase Console:
 *   https://console.firebase.google.com → Remote Config → Adicionar parâmetro
 */

import type { RemoteConfig } from "firebase/remote-config";
import { getRemoteConfigInstance } from "@/lib/firebase";

// ─── Valores padrão (usados offline / antes do fetch) ───────────────────────

const DEFAULTS: Record<string, string | boolean | number> = {
  // Integrações Google
  enable_whatsapp: false,
  enable_meet: false,
  enable_ocr: false,
  enable_maps: false,
  enable_calendar_sync: false,
  enable_fcm_push: false,

  // IA
  ai_model: "gemini-2.0-flash",
  enable_ai_image_analysis: true,
  enable_ai_treatment_plan: true,

  // Manutenção
  maintenance_mode: false,
  maintenance_message: "Sistema em manutenção. Voltamos em breve.",

  // UX
  show_gamification: true,
  show_telemedicine: true,
  max_patients_free_tier: 50,
};

// ─── Inicialização ───────────────────────────────────────────────────────────

let initialized = false;
let remoteConfig: RemoteConfig | null = null;
let remoteConfigApi: typeof import("firebase/remote-config") | null = null;

async function loadRemoteConfig(): Promise<RemoteConfig | null> {
  if (remoteConfig && remoteConfigApi) return remoteConfig;

  remoteConfigApi = await import("firebase/remote-config");
  remoteConfig = await getRemoteConfigInstance();
  return remoteConfig;
}

export async function initRemoteConfig(): Promise<void> {
  if (initialized) return;

  const config = await loadRemoteConfig();
  if (!config || !remoteConfigApi) return;

  // Valores padrão aplicados imediatamente (sem rede)
  config.defaultConfig = DEFAULTS;

  // Intervalo mínimo entre fetches (12h em produção, 0 em dev)
  config.settings.minimumFetchIntervalMillis = import.meta.env.DEV ? 0 : 12 * 60 * 60 * 1000;

  try {
    await remoteConfigApi.fetchAndActivate(config);
    initialized = true;
  } catch (_err) {}
}

// ─── Helpers de leitura ───────────────────────────────────────────────────────

export function flag(key: string): boolean {
  if (!remoteConfig || !remoteConfigApi) return Boolean(DEFAULTS[key] ?? false);
  return remoteConfigApi.getBoolean(remoteConfig, key);
}

export function configString(key: string): string {
  if (!remoteConfig || !remoteConfigApi) return String(DEFAULTS[key] ?? "");
  return remoteConfigApi.getString(remoteConfig, key);
}

export function configValue(key: string) {
  if (!remoteConfig || !remoteConfigApi) return null;
  return remoteConfigApi.getValue(remoteConfig, key);
}

// ─── Flags tipadas (IntelliSense + type safety) ──────────────────────────────

export const features = {
  whatsapp: () => flag("enable_whatsapp"),
  meet: () => flag("enable_meet"),
  ocr: () => flag("enable_ocr"),
  maps: () => flag("enable_maps"),
  calendarSync: () => flag("enable_calendar_sync"),
  fcmPush: () => flag("enable_fcm_push"),
  aiImageAnalysis: () => flag("enable_ai_image_analysis"),
  aiTreatmentPlan: () => flag("enable_ai_treatment_plan"),
  gamification: () => flag("show_gamification"),
  telemedicine: () => flag("show_telemedicine"),
  maintenance: () => flag("maintenance_mode"),
  maintenanceMessage: () => configString("maintenance_message"),
  aiModel: () => configString("ai_model"),
};
