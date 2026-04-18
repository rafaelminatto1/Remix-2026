import posthog from "posthog-js";

export function initPostHog() {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;

  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || "https://app.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    session_recording: {
      maskAllInputs: true,
      maskInputOptions: { password: true, email: true, cpf: true },
    },
    loaded: (ph) => {
      if (import.meta.env.DEV) ph.opt_out_capturing();
    },
  });
}

export function identifyPostHogUser(uid: string, properties?: Record<string, unknown>) {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.identify(uid, properties);
}

export function capturePostHogEvent(event: string, properties?: Record<string, unknown>) {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.capture(event, properties);
}

export function resetPostHogUser() {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.reset();
}

export const PhEvents = {
  PATIENT_CREATED: "patient_created",
  APPOINTMENT_SCHEDULED: "appointment_scheduled",
  APPOINTMENT_CANCELLED: "appointment_cancelled",
  SOAP_SAVED: "soap_evolution_saved",
  AI_SCRIBE_USED: "ai_scribe_used",
  AI_ANALYSIS_REQUESTED: "ai_analysis_requested",
  ASSESSMENT_COMPLETED: "assessment_completed",
  PDF_EXPORTED: "pdf_exported",
  WHATSAPP_SENT: "whatsapp_message_sent",
  PAYMENT_RECEIVED: "payment_received",
  USER_LOGIN: "user_login",
  USER_LOGOUT: "user_logout",
} as const;
