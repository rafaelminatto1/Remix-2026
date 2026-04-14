'use client';

import React, { useState, useEffect } from 'react';
import { HomeIcon, CalendarIcon, UsersIcon, MenuIcon, BellIcon, SearchIcon, UserIcon } from './Icons';

interface MobileAppLayoutProps {
    currentPage: string;
    onNavigate: (page: string) => void;
    children: React.ReactNode;
}

export default function MobileAppLayout({ currentPage, onNavigate, children }: MobileAppLayoutProps) {
    const navItems = [
        { id: 'dashboard', icon: HomeIcon, label: 'Início' },
        { id: 'agenda', icon: CalendarIcon, label: 'Agenda' },
        { id: 'patients', icon: UsersIcon, label: 'Pacientes' },
        { id: 'menu', icon: MenuIcon, label: 'Menu' },
    ];

    const getTitle = () => {
        if (currentPage === 'dashboard') return 'FisioFlow';
        if (currentPage === 'agenda') return 'Agenda';
        if (currentPage === 'patients') return 'Pacientes';
        if (currentPage === 'menu') return 'Menu';
        return 'FisioFlow';
    };

    return (
        <div className="h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden font-sans">
            {/* Native-like Top App Bar */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex justify-between items-center shrink-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-md">
                        RM
                    </div>
                    <h1 className="font-bold text-lg text-slate-800 dark:text-white tracking-tight">{getTitle()}</h1>
                </div>
                <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                    <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <SearchIcon className="w-5 h-5" />
                    </button>
                    <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative">
                        <BellIcon className="w-5 h-5" />
                        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto scroll-smooth pb-20">
                {children}
            </main>

            {/* Native-like Bottom Navigation */}
            <div className="fixed bottom-0 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex justify-around items-center pb-6 pt-2 px-2 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                {navItems.map(item => {
                    const isActive = currentPage === item.id || (item.id === 'menu' && !['dashboard', 'agenda', 'patients'].includes(currentPage));
                    const Icon = item.icon;
                    return (
                        <button 
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`flex flex-col items-center p-2 min-w-[64px] transition-all duration-200 ${isActive ? 'text-blue-600 dark:text-blue-400 scale-110' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'}`}
                        >
                            <Icon className={`w-6 h-6 mb-1 ${isActive ? 'fill-blue-600/20' : ''}`} />
                            <span className="text-[10px] font-semibold">{item.label}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    );
}
