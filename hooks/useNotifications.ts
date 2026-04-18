import { arrayUnion, doc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { auth, db, getMessagingInstance } from "../lib/firebase";

export const useNotifications = () => {
  const [token, setToken] = useState<string | null>(null);

  const requestPermission = async () => {
    const messaging = await getMessagingInstance();
    if (!messaging) return;

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        const { getToken } = await import("firebase/messaging");
        const fcmToken = await getToken(messaging, {
          vapidKey: import.meta.env.VITE_FCM_VAPID_KEY, // Deve ser configurada no .env
        });

        if (fcmToken) {
          setToken(fcmToken);
          await saveTokenToFirestore(fcmToken);
        }
      }
    } catch (_error) {}
  };

  const saveTokenToFirestore = async (fcmToken: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        fcmTokens: arrayUnion(fcmToken),
        lastActive: new Date().toISOString(),
      });
    } catch (_error) {}
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let disposed = false;

    void (async () => {
      const messaging = await getMessagingInstance();
      if (!messaging || disposed) return;

      const { onMessage } = await import("firebase/messaging");
      unsubscribe = onMessage(messaging, (payload) => {
        toast(payload.notification?.title || "Notificação", {
          description: payload.notification?.body,
          action: {
            label: "Ver",
            onClick: () => {},
          },
        });
      });
    })();

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, []);

  return { token, requestPermission };
};
