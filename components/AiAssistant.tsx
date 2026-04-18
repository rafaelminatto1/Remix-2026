"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { generateAssistantContextualResponse } from "../app/actions/ai";
import { BotIcon, BrainCircuitIcon, SendIcon, SparklesIcon, UserIcon, XIcon } from "./Icons";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
}

// Simulated dynamic context — in production, this would be fetched from the current dashboard state/Firestore
const CLINIC_CONTEXT = {
  active_patients: 154,
  patients_at_risk: 12,
  pending_evolutions: 3,
  today_appointments: 14,
  monthly_revenue: "R$ 42.500",
  most_common_diagnosis: "Lombalgia Crônica",
  therapists: ["Dr. Ricardo", "Dra. Marina", "Dr. Fabio"],
  highlights: "O NPS subiu 5 pontos esta semana. 2 novos leads entraram hoje.",
};

const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "model",
      text: "Olá! Sou o assistente inteligente do FisioFlow. Já analisei os dados da sua clínica e estou pronto para ajudar. O que você gostaria de saber hoje?",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userText = inputText;
    const userMsg: Message = { id: Date.now().toString(), role: "user", text: userText };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      // Use the Server Action for Grounded AI response
      const result = await generateAssistantContextualResponse(userText, CLINIC_CONTEXT);

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: result.text || "Desculpe, tive um problema ao processar sua pergunta.",
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (_error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "model",
          text: "Erro ao conectar com a IA. Tente novamente.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {/* Chat Window */}
      <div
        className={`
        bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-80 sm:w-96 mb-4 overflow-hidden transition-all duration-500 origin-bottom-right pointer-events-auto flex flex-col
        ${isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-12 pointer-events-none"}
      `}
      >
        {/* Header */}
        <div className="bg-slate-900 dark:bg-white p-5 flex justify-between items-center text-white dark:text-slate-900 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <BrainCircuitIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">FisioFlow Intelligence</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                <p className="text-[10px] opacity-70 font-bold uppercase tracking-wider">
                  Conectado aos Dados
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="hover:bg-slate-800 dark:hover:bg-slate-100 p-1.5 rounded-full transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="h-[400px] overflow-y-auto p-5 bg-slate-50 dark:bg-slate-950 space-y-6 scrollbar-hide">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center mt-1 ${msg.role === "user" ? "bg-indigo-100 text-indigo-600" : "bg-slate-800 text-white dark:bg-white dark:text-slate-900"}`}
                >
                  {msg.role === "user" ? (
                    <UserIcon className="w-4 h-4" />
                  ) : (
                    <BotIcon className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={`
                            rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed whitespace-pre-wrap
                            ${
                              msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-tr-none"
                                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none"
                            }
                        `}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start animate-pulse">
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-7 h-7 rounded-full shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center mt-1">
                  <BotIcon className="w-4 h-4 text-slate-400" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex gap-1.5 items-center">
                  <div
                    className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  ></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Action Sugestions */}
        {!isLoading && isOpen && (
          <div className="p-3 bg-slate-50 dark:bg-slate-950 flex gap-2 overflow-x-auto scrollbar-hide border-t border-slate-100 dark:border-slate-800">
            {[
              "Quais pacientes em risco?",
              "Resumo do faturamento",
              "Dicas para hoje",
              "Evoluções pendentes",
            ].map((sug) => (
              <button
                key={sug}
                onClick={() => {
                  setInputText(sug);
                }}
                className="whitespace-nowrap px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all active:scale-95"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <form
          onSubmit={handleSendMessage}
          className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Pergunte sobre sua clínica..."
            className="flex-1 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all placeholder:text-slate-400 text-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="bg-indigo-600 text-white w-11 h-11 rounded-2xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center hover:scale-110 active:scale-90"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
            group flex items-center justify-center w-16 h-16 rounded-3xl shadow-2xl hover:scale-110 transition-all duration-500 pointer-events-auto relative
            ${isOpen ? "bg-slate-900 text-white rotate-180" : "bg-indigo-600 text-white"}
        `}
      >
        {isOpen ? (
          <XIcon className="w-7 h-7" />
        ) : (
          <div className="relative">
            <SparklesIcon className="w-8 h-8 absolute -top-1 -right-1 opacity-100 group-hover:opacity-0 transition-opacity duration-300 scale-100 group-hover:scale-50 animate-pulse text-indigo-200" />
            <BrainCircuitIcon className="w-8 h-8" />
          </div>
        )}
      </button>
    </div>
  );
};

export default AiAssistant;
