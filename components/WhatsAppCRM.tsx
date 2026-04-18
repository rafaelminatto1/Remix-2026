"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import type { Automation, Conversation, Message } from "../types";
import {
  CheckCheckIcon,
  CheckCircleIcon,
  CheckIcon,
  FileTextIcon,
  GlobeIcon,
  MessageCircleIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SparklesIcon,
  UserIcon,
} from "./Icons";

const WhatsAppCRM: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"inbox" | "automations">("inbox");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [_isAutomationModalOpen, setIsAutomationModalOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial subscriptions
  useEffect(() => {
    if (!user?.clinicId) return;

    const unsubConv = api.conversations.subscribe(user.clinicId, (data) => {
      setConversations(data as Conversation[]);
    });

    const unsubAuto = api.automations.subscribe(user.clinicId, (data) => {
      setAutomations(data as Automation[]);
    });

    return () => {
      unsubConv();
      unsubAuto();
    };
  }, [user?.clinicId]);

  // Message subscription for selected conversation
  useEffect(() => {
    if (!selectedConv?.id) {
      setMessages([]);
      return;
    }

    const unsubMsgs = api.conversations.subscribeMessages(selectedConv.id, (data) => {
      setMessages(data as Message[]);
      if (selectedConv.unreadCount > 0) {
        api.conversations.markAsRead(selectedConv.id);
      }
    });

    return () => unsubMsgs();
  }, [selectedConv?.id, selectedConv.unreadCount]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedConv || !messageText.trim() || isSending) return;

    setIsSending(true);
    try {
      await api.whatsappSend(selectedConv.id, messageText);
      setMessageText("");
    } catch (_err) {
    } finally {
      setIsSending(false);
    }
  };

  const toggleAutomation = async (auto: Automation) => {
    await api.automations.update(auto.id, { isActive: !auto.isActive });
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contactPhone?.includes(searchTerm)
  );

  const formatTimestamp = (ts: any) => {
    if (!ts) return "";
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return format(date, "HH:mm", { locale: ptBR });
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Glass Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-emerald-500 rounded-lg shadow-lg shadow-emerald-200">
              <MessageCircleIcon className="w-5 h-5 text-white" />
            </div>
            Omnichannel Inbox
          </h2>
          <p className="text-xs font-bold text-slate-500 ml-10">
            WhatsApp + Web Chat em um só lugar
          </p>
        </div>

        <div className="flex bg-slate-100/50 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab("inbox")}
            className={`px-6 py-2 rounded-lg text-sm font-black transition-all ${activeTab === "inbox" ? "bg-white text-emerald-600 shadow-lg" : "text-slate-500 hover:text-slate-700"}`}
          >
            Conversas
          </button>
          <button
            onClick={() => setActiveTab("automations")}
            className={`px-6 py-2 rounded-lg text-sm font-black transition-all ${activeTab === "automations" ? "bg-white text-emerald-600 shadow-lg" : "text-slate-500 hover:text-slate-700"}`}
          >
            Automações
          </button>
        </div>
      </div>

      {activeTab === "inbox" ? (
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Left Panel: Conversation List */}
          <div className="w-80 flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="relative">
                <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nome ou fone..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={`w-full p-3 rounded-2xl text-left transition-all flex gap-3 items-start group relative ${selectedConv?.id === conv.id ? "bg-emerald-50 shadow-sm border border-emerald-100" : "hover:bg-slate-50 border border-transparent"}`}
                >
                  <div className="relative">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${conv.channel === "whatsapp" ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"}`}
                    >
                      {conv.patientName.charAt(0)}
                    </div>
                    <div
                      className={`absolute -bottom-1 -right-1 p-1 rounded-full shadow-md border-2 border-white ${conv.channel === "whatsapp" ? "bg-emerald-500" : "bg-blue-500"}`}
                    >
                      {conv.channel === "whatsapp" ? (
                        <MessageCircleIcon className="w-2.5 h-2.5 text-white" />
                      ) : (
                        <GlobeIcon className="w-2.5 h-2.5 text-white" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <h4
                        className={`text-sm font-black truncate ${selectedConv?.id === conv.id ? "text-emerald-900" : "text-slate-900"}`}
                      >
                        {conv.patientName}
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400">
                        {formatTimestamp(conv.lastMessageAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{conv.lastMessagePreview}</p>
                  </div>

                  {conv.unreadCount > 0 && (
                    <div className="absolute right-3 bottom-3 bg-emerald-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-lg shadow-emerald-200 animate-bounce">
                      {conv.unreadCount}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Chat Window */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden relative">
            {selectedConv ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-sm z-10">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${selectedConv.channel === "whatsapp" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-100" : "bg-blue-500 text-white shadow-lg shadow-blue-100"}`}
                    >
                      {selectedConv.patientName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 leading-none mb-1">
                        {selectedConv.patientName}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full animate-pulse ${selectedConv.status === "open" ? "bg-emerald-500" : "bg-slate-300"}`}
                        ></span>
                        <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                          {selectedConv.channel === "whatsapp"
                            ? `WhatsApp • +${selectedConv.contactPhone}`
                            : "Website Widget"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all border border-slate-100 shadow-sm"
                      title="Prontuário"
                    >
                      <FileTextIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => api.conversations.resolve(selectedConv.id)}
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all border border-slate-100 shadow-sm"
                      title="Resolver"
                    >
                      <CheckCircleIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Messages Area */}
                <div
                  ref={scrollRef}
                  className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50"
                >
                  {messages.map((msg, i) => {
                    const isStaff = msg.direction === "outbound";
                    return (
                      <div
                        key={msg.id || i}
                        className={`flex flex-col group ${isStaff ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[75%] p-4 rounded-2xl shadow-sm relative ${
                            isStaff
                              ? "bg-emerald-600 text-white rounded-tr-none"
                              : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                          }`}
                        >
                          <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                            {msg.body}
                          </p>

                          <div
                            className={`flex items-center gap-1.5 mt-2 opacity-60 ${isStaff ? "justify-end" : "justify-start"}`}
                          >
                            <span className="text-[9px] font-bold uppercase tracking-tighter">
                              {formatTimestamp(msg.sentAt)}
                            </span>
                            {isStaff && (
                              <div className="flex items-center">
                                {msg.status === "read" ? (
                                  <CheckCheckIcon className="w-3 h-3 text-blue-200" />
                                ) : (
                                  <CheckIcon className="w-3 h-3" />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        {isStaff && msg.senderName && (
                          <span className="text-[9px] font-black text-slate-400 mt-1 mr-1 uppercase">
                            {msg.senderName}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-slate-100">
                  <form onSubmit={handleSendMessage} className="flex gap-3">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Responda aqui..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-medium focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                        <button
                          type="button"
                          className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                        >
                          <PlusIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <button
                      disabled={isSending}
                      className={`p-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center min-w-[56px] ${isSending ? "opacity-50 cursor-not-allowed" : "active:scale-95"}`}
                    >
                      <SendIcon className={`w-5 h-5 ${isSending ? "animate-pulse" : ""}`} />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-40">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <MessageCircleIcon className="w-12 h-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">Selecione uma conversa</h3>
                <p className="text-sm font-bold text-slate-500 max-w-xs">
                  Escolha um lead ou paciente ao lado para gerenciar o atendimento omnichannel.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-black text-slate-800 flex items-center gap-2">
              <SparklesIcon className="w-5 h-5 text-emerald-500" />
              Fluxos Automáticos
            </h3>
            <button
              onClick={() => setIsAutomationModalOpen(true)}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95 flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" /> Nova Automação
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {automations.map((auto) => (
              <div
                key={auto.id}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md flex flex-col gap-4 relative group hover:border-emerald-300 transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="p-2.5 bg-slate-100 rounded-xl group-hover:bg-emerald-500 transition-all group-hover:text-white">
                    {auto.action === "send_whatsapp" ? (
                      <MessageCircleIcon className="w-5 h-5" />
                    ) : (
                      <UserIcon className="w-5 h-5" />
                    )}
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={auto.isActive}
                      onChange={() => toggleAutomation(auto)}
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 mb-1">{auto.name}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {auto.trigger.replace("_", " ")}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-50 mt-auto">
                  <p className="text-xs text-slate-600 line-clamp-2 italic">
                    "{auto.messageBody || auto.templateName}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {automations.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white rounded-3xl border-2 border-dashed border-slate-200 opacity-50">
              <SparklesIcon className="w-12 h-12 text-slate-300 mb-4" />
              <p className="font-bold text-slate-500">Nenhuma automação configurada ainda.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WhatsAppCRM;
