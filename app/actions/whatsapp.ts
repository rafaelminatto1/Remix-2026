"use client";

import { httpsCallable } from "firebase/functions";
import { functions } from "../../lib/firebase";

type ActionResult = { success: boolean; message: string };

export async function sendAppointmentReminder(appointmentId: string): Promise<ActionResult> {
  try {
    const triggerManualReminder = httpsCallable(functions, "triggerManualReminder");
    await triggerManualReminder({ appointmentId });
    return { success: true, message: "Lembrete de WhatsApp enviado com sucesso." };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Erro desconhecido ao enviar lembrete.",
    };
  }
}

export async function sendReactivationMessage(_patientId: string): Promise<ActionResult> {
  return {
    success: false,
    message:
      "Reativação deve ser enviada pelo CRM/WhatsApp, com conversa e autorização da clínica.",
  };
}

export async function sendPathologyContent(
  _patientId: string,
  _pathology: string
): Promise<ActionResult> {
  return {
    success: false,
    message:
      "Envio de conteúdo por patologia ainda precisa de template aprovado no WhatsApp Business.",
  };
}
