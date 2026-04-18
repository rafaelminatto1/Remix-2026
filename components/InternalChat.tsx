"use client";

import type React from "react";
import { useState } from "react";
import { MessageCircleIcon, SendIcon, UsersIcon, XIcon } from "./Icons";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
}

const MOCK_MESSAGES: Message[] = [
  {
    id: "1",
    senderId: "2",
    senderName: "Dra. Ana (Fisio)",
    text: "Oi, alguém pode cobrir meu horário das 14h amanhã?",
    timestamp: new Date(Date.now() - 3600000),
  },
  {
    id: "2",
    senderId: "3",
    senderName: "Carlos (Recepção)",
    text: "Eu aviso os pacientes se precisar remarcar.",
    timestamp: new Date(Date.now() - 1800000),
  },
];

const CURRENT_USER_ID = "1";

export default function InternalChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg: Message = {
      id: Math.random().toString(),
      senderId: CURRENT_USER_ID,
      senderName: "Você",
      text: newMessage,
      timestamp: new Date(),
    };

    setMessages([...messages, msg]);
    setNewMessage("");
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-24 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 transition-transform hover:scale-105 z-40 ${isOpen ? "hidden" : "flex"}`}
      >
        <MessageCircleIcon className="w-6 h-6" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-primary text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <UsersIcon className="w-5 h-5" />
              <h3 className="font-bold">Chat da Equipe</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
            {messages.map((msg) => {
              const isMe = msg.senderId === CURRENT_USER_ID;
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                  <span className="text-[10px] text-slate-400 mb-1 px-1">
                    {msg.senderName} •{" "}
                    {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <div
                    className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${isMe ? "bg-primary text-white rounded-tr-sm" : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm"}`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="Digite uma mensagem..."
              className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <SendIcon className="w-4 h-4 ml-1" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
