import "./globals.css";
import type React from "react";
import { Toaster } from "sonner";
import AiAssistant from "../components/AiAssistant";
import AppLayout from "../components/AppLayout";
import InternalChat from "../components/InternalChat";
import { NextRouterProvider } from "../components/NextRouterProvider";

export const metadata = {
  title: "FisioFlow Dashboard",
  description: "Sistema de gestão para clínicas de fisioterapia",
};

export default function RootLayout({ children }: { children?: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900">
        <NextRouterProvider>
          <AppLayout>{children}</AppLayout>
          <InternalChat />
          <AiAssistant />
          <Toaster position="top-right" richColors />
        </NextRouterProvider>
      </body>
    </html>
  );
}
