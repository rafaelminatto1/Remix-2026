/**
 * FisioFlow — Serviço de Notificações
 *
 * Enfileira notificações push (FCM), WhatsApp e e-mail via Firestore.
 * A Cloud Function `processNotificationQueue` processa a fila via Admin SDK.
 *
 * Campos esperados pela Cloud Function:
 *   type         : 'fcm' | 'whatsapp' | 'email'
 *   userId       : UID do destinatário (FCM)
 *   phoneNumber  : telefone do destinatário (WhatsApp)
 *   to           : endereço de e-mail (email)
 *   subject      : assunto do e-mail
 *   title        : título da notificação (FCM / cabeçalho do e-mail)
 *   body         : corpo da mensagem
 *   url          : deep-link ao clicar na notificação (FCM)
 *   tag          : agrupamento de notificações (FCM)
 *   scheduledFor : se definido, só envia após essa data (lembrete 24h)
 *   status       : 'pending' → 'sent' | 'failed'
 */

import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

// ─── Fila de notificações ────────────────────────────────────────────────────

async function enqueue(job: {
  type: "fcm" | "whatsapp" | "email";
  userId?: string;
  phoneNumber?: string;
  to?: string;
  subject?: string;
  title?: string;
  body: string;
  url?: string;
  tag?: string;
  data?: Record<string, string>;
  scheduledFor?: Date;
  clinicId?: string;
}): Promise<void> {
  if (!auth.currentUser) return;
  await addDoc(collection(db, "notificationQueue"), {
    ...job,
    scheduledFor: job.scheduledFor ? Timestamp.fromDate(job.scheduledFor) : null,
    createdAt: serverTimestamp(),
    status: "pending",
    createdBy: auth.currentUser.uid,
  });
}

// ─── API pública ─────────────────────────────────────────────────────────────

export const notifications = {
  /**
   * Lembrete de consulta — disparado 24h antes (scheduledFor)
   * Envia FCM + WhatsApp + e-mail
   */
  appointmentReminder: async (params: {
    recipientUid: string;
    patientName: string;
    time: string;
    appointmentId: string;
    patientPhone?: string;
    patientEmail?: string;
    scheduledFor?: Date;
  }) => {
    const firstName = params.patientName.split(" ")[0];

    await enqueue({
      type: "fcm",
      userId: params.recipientUid,
      title: "📅 Lembrete de Consulta — FisioFlow",
      body: `${params.patientName}, sua consulta é amanhã às ${params.time}. Confirme presença!`,
      url: `/agenda?appointment=${params.appointmentId}`,
      tag: "appointment-reminder",
      data: { appointmentId: params.appointmentId, type: "reminder" },
      scheduledFor: params.scheduledFor,
    });

    if (params.patientPhone) {
      await enqueue({
        type: "whatsapp",
        phoneNumber: params.patientPhone,
        body: `📅 Olá, ${firstName}! Lembrete: sua consulta é amanhã às ${params.time}.\nResponda SIM para confirmar ou entre em contato para remarcar.`,
        scheduledFor: params.scheduledFor,
      });
    }

    if (params.patientEmail) {
      await enqueue({
        type: "email",
        to: params.patientEmail,
        subject: `📅 Lembrete: sua consulta é amanhã às ${params.time}`,
        title: "📅 Lembrete de Consulta",
        body: `Olá, ${firstName}!\n\nSua consulta está marcada para amanhã às ${params.time}.\n\nResponda SIM no WhatsApp para confirmar, ou entre em contato caso precise remarcar.\n\nAté lá! 🙌`,
        scheduledFor: params.scheduledFor,
      });
    }
  },

  /**
   * Confirmação imediata ao criar/confirmar agendamento
   * Envia FCM + e-mail
   */
  appointmentConfirmed: async (params: {
    recipientUid: string;
    therapistName: string;
    time: string;
    date: string;
    appointmentId: string;
    patientName?: string;
    patientEmail?: string;
  }) => {
    const firstName = params.patientName?.split(" ")[0] || "Olá";

    await enqueue({
      type: "fcm",
      userId: params.recipientUid,
      title: "✅ Consulta Confirmada — FisioFlow",
      body: `Consulta com ${params.therapistName} às ${params.time} confirmada.`,
      url: `/agenda?appointment=${params.appointmentId}`,
      tag: "appointment-confirmed",
      data: { appointmentId: params.appointmentId, type: "confirmed" },
    });

    if (params.patientEmail) {
      await enqueue({
        type: "email",
        to: params.patientEmail,
        subject: "✅ Consulta confirmada — FisioFlow",
        title: "✅ Consulta Confirmada",
        body: `Olá, ${firstName}!\n\nSua consulta com ${params.therapistName} foi confirmada:\n📅 Data: ${params.date}\n🕐 Horário: ${params.time}\n\nAté lá! 💙`,
      });
    }
  },

  /**
   * Notificação de cancelamento
   * Envia FCM + WhatsApp + e-mail
   */
  appointmentCancelled: async (params: {
    recipientUid: string;
    time: string;
    date: string;
    appointmentId: string;
    patientName?: string;
    patientPhone?: string;
    patientEmail?: string;
  }) => {
    const firstName = params.patientName?.split(" ")[0] || "Olá";

    await enqueue({
      type: "fcm",
      userId: params.recipientUid,
      title: "❌ Consulta Cancelada — FisioFlow",
      body: `Sua consulta das ${params.time} foi cancelada. Entre em contato para remarcar.`,
      url: "/agenda",
      tag: "appointment-cancelled",
      data: { appointmentId: params.appointmentId, type: "cancelled" },
    });

    if (params.patientPhone) {
      await enqueue({
        type: "whatsapp",
        phoneNumber: params.patientPhone,
        body: `❌ Olá, ${firstName}. Sua consulta do dia ${params.date} às ${params.time} foi cancelada.\nEntre em contato para remarcar.`,
      });
    }

    if (params.patientEmail) {
      await enqueue({
        type: "email",
        to: params.patientEmail,
        subject: "❌ Consulta cancelada — FisioFlow",
        title: "❌ Consulta Cancelada",
        body: `Olá, ${firstName}.\n\nInformamos que sua consulta do dia ${params.date} às ${params.time} foi cancelada.\n\nEntre em contato para reagendar. Pedimos desculpas pelo inconveniente.`,
      });
    }
  },

  /**
   * Alerta de pacote quase esgotado (para o fisioterapeuta)
   */
  packageAlert: async (params: {
    recipientUid: string;
    patientName: string;
    remaining: number;
    patientId: string;
  }) => {
    await enqueue({
      type: "fcm",
      userId: params.recipientUid,
      title: "⚠️ Pacote Quase Esgotado — FisioFlow",
      body: `${params.patientName} tem apenas ${params.remaining} sessão(ões) restante(s). Avise para renovar!`,
      url: `/patients/${params.patientId}`,
      tag: "package-alert",
      data: { patientId: params.patientId, type: "package" },
    });
  },

  /**
   * Nova prescrição de exercícios
   * Envia FCM + WhatsApp + e-mail
   */
  newPrescription: async (params: {
    recipientUid: string;
    patientName: string;
    patientId: string;
    patientPhone?: string;
    patientEmail?: string;
    portalLink?: string;
  }) => {
    const firstName = params.patientName.split(" ")[0];

    await enqueue({
      type: "fcm",
      userId: params.recipientUid,
      title: "💪 Nova Prescrição — FisioFlow",
      body: `${params.patientName}, seu fisioterapeuta adicionou novos exercícios para você!`,
      url: `/patients/${params.patientId}`,
      tag: "new-prescription",
      data: { patientId: params.patientId, type: "prescription" },
    });

    if (params.patientPhone) {
      await enqueue({
        type: "whatsapp",
        phoneNumber: params.patientPhone,
        body: `💪 Olá, ${firstName}! Seu fisioterapeuta adicionou novos exercícios para você.${params.portalLink ? ` Acesse: ${params.portalLink}` : ""}`,
      });
    }

    if (params.patientEmail) {
      await enqueue({
        type: "email",
        to: params.patientEmail,
        subject: "💪 Novos exercícios disponíveis — FisioFlow",
        title: "💪 Nova Prescrição de Exercícios",
        body: `Olá, ${firstName}!\n\nSeu fisioterapeuta preparou uma nova prescrição de exercícios personalizada para você.${params.portalLink ? `\n\nAcesse seu portal para ver os exercícios:\n${params.portalLink}` : ""}\n\nBons exercícios! 💙`,
      });
    }
  },
};
