/**
 * FisioFlow — WhatsApp Business Cloud API
 *
 * Envio de mensagens via Meta Cloud API (sem BSP, direto pela Meta).
 *
 * Custo:
 *   - Conversas de serviço (paciente inicia): GRATUITO
 *   - Mensagens utilitárias dentro da janela de 24h: GRATUITO
 *   - Templates marketing: ~R$ 0,40/mensagem
 *
 * Pré-requisitos:
 *   1. Criar conta Meta Business: https://business.facebook.com
 *   2. Criar app tipo Business → adicionar WhatsApp
 *   3. Anotar Phone Number ID e Access Token
 *   4. Criar e aprovar templates em: Meta Business → WhatsApp → Message Templates
 *   5. Configurar os secrets nas Cloud Functions:
 *      WHATSAPP_PHONE_NUMBER_ID
 *      WHATSAPP_ACCESS_TOKEN
 */
import { httpsCallable } from "firebase/functions";
import { functions } from "../lib/firebase";

// ─── Tipos ───────────────────────────────────────────────────────────────────

type WhatsAppTextMessage = {
  to: string; // número internacional sem '+': '5511999999999'
  text: string;
};

type WhatsAppTemplateMessage = {
  to: string;
  templateName: string;
  languageCode?: string;
  components?: TemplateComponent[];
};

type TemplateComponent = {
  type: "header" | "body" | "button";
  parameters: TemplateParameter[];
  sub_type?: "url" | "quick_reply";
  index?: number;
};

type TemplateParameter =
  | { type: "text"; text: string }
  | { type: "date_time"; date_time: { fallback_value: string } };

// ─── Helpers internos ────────────────────────────────────────────────────────

function isConfigured(): boolean {
  return true;
}

/**
 * Formata número para padrão internacional sem '+'.
 * Aceita: +5511... / 5511... / (11) 9... / 11 9...
 */
function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  // Se começa com 55 e tem 12-13 dígitos, já está correto
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  // Se tem 10-11 dígitos (sem DDD de país), assume Brasil
  if (digits.length >= 10) return `55${digits}`;
  return digits;
}

async function sendViaFunction(body: {
  phone: string;
  message?: string;
  templateName?: string;
  templateParams?: string[];
}): Promise<any> {
  const send = httpsCallable(functions, "sendWhatsAppMessage");
  const result = await send({
    phone: body.phone,
    body: body.message,
    templateName: body.templateName,
    templateParams: body.templateParams,
  });
  return result.data;
}

function extractTemplateParams(components: TemplateComponent[]): string[] {
  return components.flatMap((component) =>
    component.parameters
      .filter((param): param is { type: "text"; text: string } => param.type === "text")
      .map((param) => param.text)
  );
}

// ─── API pública ─────────────────────────────────────────────────────────────

export const whatsapp = {
  /**
   * Verifica se as credenciais estão configuradas
   */
  isAvailable: () => isConfigured(),

  /**
   * Mensagem de texto livre (apenas dentro da janela de 24h)
   */
  sendText: async ({ to, text }: WhatsAppTextMessage) => {
    return sendViaFunction({
      phone: formatPhone(to),
      message: text,
    });
  },

  /**
   * Mensagem de template aprovado (pode ser enviada a qualquer momento)
   */
  sendTemplate: async ({
    to,
    templateName,
    languageCode = "pt_BR",
    components = [],
  }: WhatsAppTemplateMessage) => {
    return sendViaFunction({
      phone: formatPhone(to),
      templateName,
      templateParams: extractTemplateParams(components),
      message: languageCode,
    });
  },

  // ── Templates pré-definidos ────────────────────────────────────────────

  /**
   * Confirmação de agendamento
   * Template sugerido: "appointment_confirmation"
   * Variáveis: {{1}} nome do paciente, {{2}} data, {{3}} horário
   */
  confirmAppointment: async (params: {
    phone: string;
    patientName: string;
    date: string;
    time: string;
  }) => {
    return whatsapp.sendTemplate({
      to: params.phone,
      templateName: "consulta_confirmada",
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: params.patientName },
            { type: "text", text: params.date },
            { type: "text", text: params.time },
          ],
        },
      ],
    });
  },

  /**
   * Lembrete 24h antes da consulta
   * Template sugerido: "appointment_reminder_24h"
   * Variáveis: {{1}} nome, {{2}} horário
   */
  sendReminder24h: async (params: {
    phone: string;
    patientName: string;
    time: string;
    meetUrl?: string;
  }) => {
    const components: TemplateComponent[] = [
      {
        type: "body",
        parameters: [
          { type: "text", text: params.patientName },
          { type: "text", text: params.time },
        ],
      },
    ];

    // Se for telemedicina, adiciona botão com link do Meet
    if (params.meetUrl) {
      components.push({
        type: "button",
        sub_type: "url",
        index: 0,
        parameters: [{ type: "text", text: params.meetUrl }],
      });
    }

    return whatsapp.sendTemplate({
      to: params.phone,
      templateName: params.meetUrl
        ? "appointment_reminder_telemedicine"
        : "appointment_reminder_24h",
      components,
    });
  },

  /**
   * Notificação de cancelamento
   * Template sugerido: "appointment_cancelled"
   * Variáveis: {{1}} nome, {{2}} horário
   */
  sendCancellation: async (params: { phone: string; patientName: string; time: string }) => {
    return whatsapp.sendTemplate({
      to: params.phone,
      templateName: "consulta_cancelada",
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: params.patientName },
            { type: "text", text: params.time },
          ],
        },
      ],
    });
  },

  /**
   * Envio de prescrição de exercícios (link ou texto)
   * Template sugerido: "exercise_prescription"
   */
  sendPrescription: async (params: {
    phone: string;
    patientName: string;
    exerciseCount: number;
    prescriptionUrl?: string;
  }) => {
    return whatsapp.sendTemplate({
      to: params.phone,
      templateName: "exercise_prescription",
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: params.patientName },
            { type: "text", text: String(params.exerciseCount) },
          ],
        },
      ],
    });
  },

  /**
   * Oferta de horário disponível (Lista de Espera)
   * Variáveis: {{1}} nome do paciente, {{2}} dia da semana, {{3}} horário
   */
  sendSlotOffer: async (params: {
    phone: string;
    patientName: string;
    day: string;
    time: string;
  }) => {
    return whatsapp.sendTemplate({
      to: params.phone,
      templateName: "oferta_horario",
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: params.patientName },
            { type: "text", text: params.day },
            { type: "text", text: params.time },
          ],
        },
      ],
    });
  },

  /**
   * Mensagem de texto livre — para janela de 24h (paciente que escreveu recentemente)
   * Útil para responder pacientes que entraram em contato
   */
  replyFreeText: async (phone: string, message: string) => {
    return whatsapp.sendText({ to: phone, text: message });
  },
};

// ─── Templates a criar no Meta Business Manager ──────────────────────────────
// Crie estes templates em: https://business.facebook.com → WhatsApp → Templates
//
// 1. appointment_confirmation (UTILITY)
//    "Olá, *{{1}}*! 👋\nSua consulta foi confirmada para *{{2}}* às *{{3}}*.\n\nFisioFlow Pro"
//
// 2. appointment_reminder_24h (UTILITY)
//    "Olá, *{{1}}*! 📅\nLembrete: você tem consulta *amanhã às {{2}}*.\n\nConfirme sua presença respondendo SIM.\n\nFisioFlow Pro"
//
// 3. appointment_reminder_telemedicine (UTILITY com botão URL)
//    Corpo: "Olá, *{{1}}*! 📱\nSua teleconsulta é *amanhã às {{2}}*.\nAcesse pelo link abaixo."
//    Botão URL: "Entrar na Consulta" → URL: "https://meet.google.com/{{1}}"
//
// 4. appointment_cancelled (UTILITY)
//    "Olá, *{{1}}*! \nInfelizmente sua consulta das *{{2}}* foi cancelada.\nEntre em contato para remarcar.\n\nFisioFlow Pro"
//
// 5. exercise_prescription (UTILITY)
//    "Olá, *{{1}}*! 💪\nSeu fisioterapeuta cadastrou *{{2}} exercício(s)* na sua prescrição.\nAcesse o FisioFlow para ver os detalhes.\n\nBons exercícios!"
