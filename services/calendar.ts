/**
 * FisioFlow — Google Calendar API
 *
 * Sincroniza agendamentos do FisioFlow com o Google Calendar do fisioterapeuta.
 * Usa Firebase Auth com GoogleAuthProvider + scope Calendar para autenticação.
 * Não requer Client ID separado — aproveita o OAuth do Firebase.
 */

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../lib/firebase";

// ─── Estado do token OAuth ───────────────────────────────────────────────────

let accessToken: string | null = null;
let tokenExpiry = 0;

function isTokenValid(): boolean {
  return !!accessToken && Date.now() < tokenExpiry;
}

// ─── Autenticação via Firebase Auth + Google Calendar Scope ─────────────────

const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.events";

/**
 * Abre popup Google via Firebase Auth solicitando scope do Calendar.
 * Retorna access token OAuth2 válido para a Google Calendar API.
 */
export async function calendarLogin(): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.addScope(CALENDAR_SCOPE);
  provider.addScope("https://www.googleapis.com/auth/calendar.readonly");
  provider.setCustomParameters({ prompt: "consent" });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken)
    throw new Error("Não foi possível obter o token do Google Calendar.");

  accessToken = credential.accessToken;
  tokenExpiry = Date.now() + 55 * 60 * 1000; // 55 min
  return accessToken;
}

export function calendarLogout(): void {
  accessToken = null;
  tokenExpiry = 0;
}

export const calendarAvailable = true;
export function isCalendarLoggedIn(): boolean {
  return isTokenValid();
}

// ─── Helpers de requisição ────────────────────────────────────────────────────

async function calendarFetch(path: string, options: RequestInit = {}): Promise<any> {
  if (!isTokenValid()) {
    accessToken = await calendarLogin();
  }

  const res = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    // Token expirado — force re-login
    if (res.status === 401) {
      accessToken = null;
      throw new Error("Sessão Google expirada. Faça login novamente.");
    }
    throw new Error(`Google Calendar API ${res.status}: ${JSON.stringify(err)}`);
  }

  return res.status === 204 ? null : res.json();
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface CalendarEvent {
  googleEventId?: string;
  summary: string;
  description?: string;
  location?: string;
  startISO: string; // ISO 8601
  endISO: string;
  attendeeEmail?: string;
  attendeeName?: string;
  meetLink?: string;
  colorId?: string; // '1'=azul lavanda, '2'=sage, etc.
  calendarId?: string; // default: 'primary'
}

// ─── API pública ─────────────────────────────────────────────────────────────

export const calendar = {
  /**
   * Cria evento no Google Calendar
   * @returns googleEventId para salvar no Firestore
   */
  createEvent: async (event: CalendarEvent): Promise<string> => {
    const body: any = {
      summary: event.summary,
      description: event.description,
      location: event.location,
      start: { dateTime: event.startISO, timeZone: "America/Sao_Paulo" },
      end: { dateTime: event.endISO, timeZone: "America/Sao_Paulo" },
      colorId: event.colorId ?? "1",
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 1440 }, // 24h antes
          { method: "popup", minutes: 30 },
        ],
      },
    };

    if (event.attendeeEmail) {
      body.attendees = [
        {
          email: event.attendeeEmail,
          displayName: event.attendeeName,
        },
      ];
      body.guestsCanSeeOtherGuests = false;
    }

    if (event.meetLink) {
      body.description =
        `${event.description ?? ""}\n\n🎥 Link Google Meet: ${event.meetLink}`.trim();
    }

    const calId = event.calendarId ?? "primary";
    const result = await calendarFetch(`/calendars/${calId}/events?sendUpdates=externalOnly`, {
      method: "POST",
      body: JSON.stringify(body),
    });

    return result.id;
  },

  /**
   * Atualiza evento existente (remarcação, mudança de status)
   */
  updateEvent: async (googleEventId: string, updates: Partial<CalendarEvent>): Promise<void> => {
    const calId = updates.calendarId ?? "primary";
    const patch: any = {};

    if (updates.summary) patch.summary = updates.summary;
    if (updates.startISO)
      patch.start = { dateTime: updates.startISO, timeZone: "America/Sao_Paulo" };
    if (updates.endISO) patch.end = { dateTime: updates.endISO, timeZone: "America/Sao_Paulo" };
    if (updates.description) patch.description = updates.description;

    await calendarFetch(`/calendars/${calId}/events/${googleEventId}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  /**
   * Cancela (exclui) evento do Google Calendar
   */
  deleteEvent: async (googleEventId: string, calendarId = "primary"): Promise<void> => {
    await calendarFetch(
      `/calendars/${calendarId}/events/${googleEventId}?sendUpdates=externalOnly`,
      {
        method: "DELETE",
      }
    );
  },

  /**
   * Lista eventos do dia (para checagem de conflitos)
   */
  listEventsForDay: async (date: string, calendarId = "primary"): Promise<any[]> => {
    const start = `${date}T00:00:00-03:00`;
    const end = `${date}T23:59:59-03:00`;
    const result = await calendarFetch(
      `/calendars/${calendarId}/events?timeMin=${encodeURIComponent(start)}&timeMax=${encodeURIComponent(end)}&singleEvents=true&orderBy=startTime`
    );
    return result?.items ?? [];
  },

  /**
   * Monta objeto de evento a partir de um Appointment do FisioFlow
   */
  fromAppointment: (params: {
    appointmentId: string;
    patientName: string;
    therapistName: string;
    startTime: string;
    endTime: string;
    type?: string;
    patientEmail?: string;
    meetLink?: string;
    clinicName?: string;
    clinicAddress?: string;
  }): CalendarEvent => ({
    summary: `${params.type === "telemedicina" ? "📱" : "🏥"} ${params.patientName} — ${params.therapistName}`,
    description: `Consulta de fisioterapia | FisioFlow\nPaciente: ${params.patientName}\nTipo: ${params.type ?? "Presencial"}\n\nID: ${params.appointmentId}`,
    location:
      params.type !== "telemedicina" ? (params.clinicAddress ?? params.clinicName) : undefined,
    startISO: params.startTime,
    endISO: params.endTime,
    attendeeEmail: params.patientEmail,
    attendeeName: params.patientName,
    meetLink: params.meetLink,
    colorId: params.type === "telemedicina" ? "9" : "1", // '9'=blueberry para telemedicina
  }),

  /**
   * Conecta o Google Calendar via popup OAuth.
   * Retorna true se conectado com sucesso.
   */
  connect: async (): Promise<boolean> => {
    try {
      await calendarLogin();
      return true;
    } catch (_err) {
      return false;
    }
  },

  isConnected: () => isCalendarLoggedIn(),
};
