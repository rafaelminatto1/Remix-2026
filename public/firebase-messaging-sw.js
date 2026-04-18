// Firebase Messaging Service Worker
// Nota: A Firebase API Key aqui é PÚBLICA por design — service workers não têm
// acesso a variáveis de ambiente. A segurança é garantida pelas Firestore Rules,
// Storage Rules e Firebase App Check, não pela ocultação da chave.

importScripts("https://www.gstatic.com/firebasejs/12.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.0.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyC42ip3lyuSZ55kgragLVxIWy0p-Foza7Y",
  authDomain: "gen-lang-client-0712485137.firebaseapp.com",
  projectId: "gen-lang-client-0712485137",
  storageBucket: "gen-lang-client-0712485137.firebasestorage.app",
  messagingSenderId: "1018153567152",
  appId: "1:1018153567152:web:8cb07821af550f33b30c75",
});

const messaging = firebase.messaging();

// Notificações recebidas com app em background / fechado
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "FisioFlow";
  const options = {
    body: payload.notification?.body || "",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    tag: payload.data?.tag || "fisioflow",
    data: payload.data || {},
    requireInteraction: false,
  };
  self.registration.showNotification(title, options);
});

// Ao clicar na notificação, abrir a URL salva no payload
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.postMessage({ type: "NAVIGATE", url });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
