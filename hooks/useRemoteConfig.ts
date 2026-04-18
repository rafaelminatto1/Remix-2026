/**
 * useRemoteConfig — Hook para consumir feature flags do Firebase Remote Config
 *
 * Uso:
 *   const isWhatsAppEnabled = useFeatureFlag('enable_whatsapp');
 *   const aiModel = useConfigString('ai_model');
 */

import { useEffect, useState } from "react";
import { configString, flag, initRemoteConfig } from "../lib/remote-config";

let initPromise: Promise<void> | null = null;

function ensureInit(): Promise<void> {
  if (!initPromise) initPromise = initRemoteConfig();
  return initPromise;
}

export function useFeatureFlag(key: string): boolean {
  const [value, setValue] = useState<boolean>(() => flag(key));

  useEffect(() => {
    ensureInit().then(() => setValue(flag(key)));
  }, [key]);

  return value;
}

export function useConfigString(key: string): string {
  const [value, setValue] = useState<string>(() => configString(key));

  useEffect(() => {
    ensureInit().then(() => setValue(configString(key)));
  }, [key]);

  return value;
}

/**
 * Hook que retorna todas as features de uma vez (evita múltiplos re-renders)
 */
export function useFeatures() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureInit().then(() => setReady(true));
  }, []);

  return {
    ready,
    whatsapp: flag("enable_whatsapp"),
    meet: flag("enable_meet"),
    ocr: flag("enable_ocr"),
    maps: flag("enable_maps"),
    calendarSync: flag("enable_calendar_sync"),
    fcmPush: flag("enable_fcm_push"),
    aiImageAnalysis: flag("enable_ai_image_analysis"),
    gamification: flag("show_gamification"),
    telemedicine: flag("show_telemedicine"),
    maintenance: flag("maintenance_mode"),
    maintenanceMessage: configString("maintenance_message"),
    aiModel: configString("ai_model"),
  };
}
