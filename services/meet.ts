/**
 * FisioFlow — Google Meet API (Spaces)
 *
 * Cria automaticamente salas do Google Meet ao agendar teleconsultas.
 * O link é salvo no Firestore e enviado ao paciente via WhatsApp/FCM.
 *
 * Custo: GRATUITO — Google Meet API não cobra por criação de espaços.
 *
 * Pré-requisitos:
 *   1. Habilitar "Google Meet API" no Google Cloud Console
 *   2. Usar as mesmas credenciais OAuth2 do Calendar (VITE_GOOGLE_CLIENT_ID)
 *      com scope adicional: https://www.googleapis.com/auth/meetings.space.created
 *   3. Ativar Google Workspace (Meet API disponível para accounts @google.com e Workspace)
 *      Alternativa gratuita: usar link simples meet.google.com/new ou Jitsi Meet
 *
 * NOTA: A Meet API requer Google Workspace para criar espaços programaticamente.
 * Para contas Gmail gratuitas, use a alternativa Jitsi Meet (100% gratuito e open source).
 */

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../lib/firebase";

const MEET_SCOPE = "https://www.googleapis.com/auth/meetings.space.created";
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// ─── Estado do token OAuth ───────────────────────────────────────────────────

let meetToken: string | null = null;
let meetTokenExpiry = 0;

// ─── Alternativa com Jitsi Meet (100% gratuito, sem OAuth) ──────────────────

/**
 * Gera link Jitsi Meet exclusivo para a teleconsulta.
 * Sem conta necessária, sem custo, funciona em qualquer dispositivo.
 * Servidor público: meet.jit.si
 *
 * Para servidor próprio: deploy Jitsi em Google Cloud (gratuito no free tier)
 */
export function generateJitsiLink(appointmentId: string): string {
  const roomName = `FisioFlow-${appointmentId.slice(0, 12)}`;
  // Parâmetros Jitsi para desativar lobby e configurar interface
  const params = new URLSearchParams({
    "config.startWithAudioMuted": "true",
    "config.startWithVideoMuted": "false",
    "interfaceConfig.SHOW_JITSI_WATERMARK": "false",
    "interfaceConfig.DEFAULT_REMOTE_DISPLAY_NAME": "Paciente",
  });
  return `https://meet.jit.si/${roomName}#${params.toString()}`;
}

/**
 * Gera link Google Meet padrão (requer que o terapeuta inicie a reunião)
 * Funciona para qualquer conta Google — o terapeuta cria a sala ao clicar
 */
export function generateMeetLink(): string {
  return "https://meet.google.com/new";
}

// ─── Google Meet API (requer Google Workspace) ───────────────────────────────

async function getMeetToken(): Promise<string> {
  if (meetToken && Date.now() < meetTokenExpiry) return meetToken;

  const provider = new GoogleAuthProvider();
  provider.addScope(MEET_SCOPE);
  provider.setCustomParameters({ prompt: "consent" });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) throw new Error("Não foi possível obter token do Google Meet.");

  meetToken = credential.accessToken;
  meetTokenExpiry = Date.now() + 55 * 60 * 1000;
  return meetToken;
}

// ─── API pública ─────────────────────────────────────────────────────────────

export const meet = {
  /**
   * Verifica se a API do Meet está disponível (sempre true — usa Jitsi como fallback)
   */
  isAvailable: () => true,

  /**
   * Cria um espaço Google Meet via API (requer Google Workspace)
   * Retorna o link da reunião para salvar no appointment
   *
   * @throws Se conta não tiver Google Workspace — use generateJitsiLink como fallback
   */
  createSpace: async (): Promise<{ meetingUrl: string; spaceId: string }> => {
    const token = await getMeetToken();

    const res = await fetch("https://meet.googleapis.com/v2/spaces", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        config: {
          accessType: "TRUSTED", // Só quem tem o link pode entrar
          entryPointAccess: "ALL",
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`Meet API ${res.status}: ${JSON.stringify(err)}`);
    }

    const space = await res.json();
    return {
      meetingUrl: space.meetingUri,
      spaceId: space.name,
    };
  },

  /**
   * Gera link de teleconsulta (com fallback automático para Jitsi)
   * Esta é a função recomendada para uso no app.
   *
   * @param appointmentId - ID do agendamento
   * @param preferGoogleMeet - true = tenta Meet primeiro, false = usa Jitsi
   */
  createTeleconsultLink: async (
    appointmentId: string,
    preferGoogleMeet = false
  ): Promise<{ url: string; provider: "google-meet" | "jitsi" }> => {
    if (preferGoogleMeet && CLIENT_ID) {
      try {
        const { meetingUrl } = await meet.createSpace();
        return { url: meetingUrl, provider: "google-meet" };
      } catch (_err) {}
    }

    // Fallback: Jitsi Meet (gratuito, sem conta, sem OAuth)
    return {
      url: generateJitsiLink(appointmentId),
      provider: "jitsi",
    };
  },
};
