import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import AppLayout from '../components/AppLayout';
import AiAssistant from '../components/AiAssistant';
import InternalChat from '../components/InternalChat';
import { Toaster } from 'sonner';
import { NextRouterProvider } from '../components/NextRouterProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FisioFlow Dashboard',
  description: 'Sistema de gestão para clínicas de fisioterapia',
};

export default function RootLayout({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        <NextRouterProvider>
          <AppLayout>
            {children}
          </AppLayout>
          <InternalChat />
          <AiAssistant />
          <Toaster position="top-right" richColors />
        </NextRouterProvider>
      </body>
    </html>
  );
}