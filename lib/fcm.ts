/**
 * FisioFlow — Firebase Cloud Messaging (FCM)
 *
 * Notificações push para pacientes e fisioterapeutas.
 * Custo: GRATUITO — mensagens ilimitadas no FCM.
 */

import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, getMessagingInstance } from "@/lib/firebase";

const VAPID_KEY = import.meta.env.VITE_FCM_VAPID_KEY as string | undefined;

// ─── Inicialização e registro de token ───────────────────────────────────────

export async function initFCM(): Promise<string | null> {
  if (typeof window === "undefined" || !("Notification" in window)) return null;
  if (!VAPID_KEY) {
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  try {
    const swReg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const messaging = await getMessagingInstance();
    if (!messaging) return null;

    const { getToken } = await import("firebase/messaging");
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swReg,
    });

    if (token && auth.currentUser) {
      await setDoc(doc(db, "users", auth.currentUser.uid, "fcmTokens", token), {
        token,
        platform: "web",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return token;
  } catch (_err) {
    return null;
  }
}

export async function removeFCMToken(token: string): Promise<void> {
  if (!auth.currentUser) return;
  await deleteDoc(doc(db, "users", auth.currentUser.uid, "fcmTokens", token));
}

export function onForegroundMessage(
  callback: (payload: { title: string; body: string; url?: string }) => void
): () => void {
  let unsubscribe: (() => void) | undefined;
  let disposed = false;

  try {
    void (async () => {
      const messaging = await getMessagingInstance();
      if (!messaging || disposed) return;

      const { onMessage } = await import("firebase/messaging");
      unsubscribe = onMessage(messaging, (payload) => {
        const title = payload.notification?.title || "FisioFlow";
        const body = payload.notification?.body || "";
        const url = payload.data?.url;
        callback({ title, body, url });
      });
    })();

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  } catch {
    return () => {};
  }
}

export const NotificationTemplates = {
  appointmentReminder: (patientName: string, time: string) => ({
    title: "📅 Lembrete de Consulta — FisioFlow",
    body: `${patientName}, sua consulta é amanhã às ${time}. Confirme presença!`,
    tag: "appointment-reminder",
  }),
  appointmentConfirmed: (therapistName: string, time: string) => ({
    title: "✅ Consulta Confirmada — FisioFlow",
    body: `Sua consulta com ${therapistName} às ${time} foi confirmada.`,
    tag: "appointment-confirmed",
  }),
  appointmentCancelled: (time: string) => ({
    title: "❌ Consulta Cancelada — FisioFlow",
    body: `Sua consulta das ${time} foi cancelada. Entre em contato para remarcar.`,
    tag: "appointment-cancelled",
  }),
  packageAlert: (remaining: number) => ({
    title: "⚠️ Pacote Quase Esgotado — FisioFlow",
    body: `Restam apenas ${remaining} sessão(ões) no seu pacote. Renove agora!`,
    tag: "package-alert",
  }),
  newPrescription: () => ({
    title: "💪 Nova Prescrição — FisioFlow",
    body: "Seu fisioterapeuta cadastrou novos exercícios para você. Confira!",
    tag: "new-prescription",
  }),
};
