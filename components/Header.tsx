"use client";

import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import type React from "react";
import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../App";
import { useAuth } from "../hooks/useAuth";
import { db } from "../lib/firebase";
import {
  AlertCircleIcon,
  BellIcon,
  BrainCircuitIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ListIcon,
  WalletIcon,
  XIcon,
} from "./Icons";

interface HeaderProps {
  currentPage?: string;
  onOpenMobileSidebar?: () => void;
}

interface Notification {
  id: string;
  type: "success" | "warning" | "error" | "info" | "financial" | "agenda";
  title: string;
  message: string;
  time: string;
  read: boolean;
  createdAt?: string;
}

const timeAgo = (isoString?: string): string => {
  if (!isoString) return "";
  const diff = (Date.now() - new Date(isoString).getTime()) / 1000;
  if (diff < 60) return "Agora";
  if (diff < 3600) return `${Math.floor(diff / 60)} min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h atrás`;
  return `${Math.floor(diff / 86400)} d atrás`;
};

const Header: React.FC<HeaderProps> = ({ currentPage, onOpenMobileSidebar }) => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { profile, user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Subscribe to real notifications from Firestore
  useEffect(() => {
    if (!profile?.clinicId) return;
    const q = query(
      collection(db, "notificationQueue"),
      where("clinicId", "==", profile.clinicId),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: Notification[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: data.type || "info",
            title: data.title || data.subject || "Notificação",
            message: data.message || data.body || "",
            time: timeAgo(data.createdAt),
            read: data.read === true || data.status === "read",
            createdAt: data.createdAt,
          };
        });
        setNotifications(items);
      },
      () => setNotifications([])
    );
    return unsub;
  }, [profile?.clinicId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllAsRead = async () => {
    if (!profile?.clinicId) return;
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(
      unread.map((n) =>
        updateDoc(doc(db, "notificationQueue", n.id), { read: true, status: "read" })
      )
    );
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "notificationQueue", id));
    } catch {
      // Optimistic remove even if delete fails (permissions)
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircleIcon className="w-4 h-4 text-emerald-500" />;
      case "warning":
        return <AlertCircleIcon className="w-4 h-4 text-amber-500" />;
      case "error":
        return <AlertCircleIcon className="w-4 h-4 text-red-500" />;
      case "financial":
        return <WalletIcon className="w-4 h-4 text-emerald-500" />;
      case "agenda":
        return <CalendarIcon className="w-4 h-4 text-blue-500" />;
      default:
        return <BrainCircuitIcon className="w-4 h-4 text-purple-500" />;
    }
  };

  const getTitle = () => {
    switch (currentPage) {
      case "dashboard":
        return "Dashboard Estratégico";
      case "agenda":
        return "Gestão de Agenda";
      case "patients":
        return "Centro de Pacientes";
      case "financial":
        return "Fluxo Financeiro";
      case "analysis":
        return "Análise Biométrica";
      case "telemedicine":
        return "Telemedicina";
      case "crm":
        return "CRM & Vendas";
      default:
        return "FisioFlow v3.0";
    }
  };

  const displayName = profile?.name || user?.displayName || "Usuário";
  const avatarUrl =
    user?.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0ea5e9&color=fff`;

  return (
    <header className="sticky top-0 z-40 h-20 px-6 flex items-center justify-between glass-card border-x-0 border-t-0 rounded-none bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
        >
          <ListIcon className="w-6 h-6" />
        </button>
        <div className="hidden md:block">
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
            {getTitle()}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-amber-400 hover:scale-105 active:scale-95 transition-all"
          title="Alternar Tema"
        >
          {theme === "light" ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <circle cx="12" cy="12" r="5" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
              />
            </svg>
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2.5 rounded-xl transition-all relative ${showNotifications ? "bg-primary/10 text-primary" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"}`}
          >
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></span>
            )}
            <BellIcon className="w-5 h-5" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-4 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-top-2 origin-top-right">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                <h3 className="font-bold text-slate-800 dark:text-white text-sm">
                  Notificações{" "}
                  {unreadCount > 0 && (
                    <span className="ml-1 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </h3>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[10px] font-bold text-primary hover:text-primary/80 flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm"
                  >
                    <CheckIcon className="w-3 h-3" /> Marcar lidas
                  </button>
                )}
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                    <BellIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-xs">Nenhuma notificação.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors relative group ${!notification.read ? "bg-blue-50/30 dark:bg-blue-900/10" : ""}`}
                      >
                        <div className="flex gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border dark:border-slate-700 ${!notification.read ? "bg-white dark:bg-slate-800 shadow-sm" : "bg-slate-100 dark:bg-slate-800 text-slate-400"}`}
                          >
                            {getIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-0.5">
                              <h4
                                className={`text-sm ${!notification.read ? "font-bold text-slate-900 dark:text-white" : "font-medium text-slate-600 dark:text-slate-400"}`}
                              >
                                {notification.title}
                              </h4>
                              <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                                {notification.time}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                              {notification.message}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => deleteNotification(notification.id, e)}
                          className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all bg-white dark:bg-slate-800 rounded-full shadow-sm"
                          title="Remover"
                        >
                          <XIcon className="w-3 h-3" />
                        </button>
                        {!notification.read && (
                          <div className="absolute top-1/2 left-1 -translate-y-1/2 w-1 h-1 bg-primary rounded-full"></div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <button className="w-full py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-colors">
                  Ver Histórico Completo
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2 hidden sm:block"></div>

        <div className="flex items-center gap-3 pl-2">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 dark:text-white leading-none">
              {displayName}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">
              {profile?.role || "Admin"}
            </p>
          </div>
          <div className="relative group cursor-pointer">
            <img
              className="h-10 w-10 rounded-xl object-cover ring-2 ring-white dark:ring-slate-800 shadow-md group-hover:ring-primary transition-all"
              src={avatarUrl}
              alt="Avatar"
            />
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
