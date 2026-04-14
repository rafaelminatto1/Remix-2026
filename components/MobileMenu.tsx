'use client';

import React, { useContext } from 'react';
import { ThemeContext } from '../App';
import { 
    UserIcon, 
    SettingsIcon, 
    BellIcon, 
    ShieldIcon, 
    CreditCardIcon, 
    BarChartIcon, 
    LogOutIcon, 
    ChevronRightIcon,
    MoonIcon,
    SunIcon,
    HelpCircleIcon
} from './Icons';
import { useRouter } from '../hooks/useRouter';

export default function MobileMenu() {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const router = useRouter();

    const menuGroups = [
        {
            title: 'Minha Conta',
            items: [
                { id: 'profile', icon: UserIcon, label: 'Perfil Profissional', action: () => router.push('settings') },
                { id: 'notifications', icon: BellIcon, label: 'Notificações', action: () => router.push('settings') },
                { id: 'security', icon: ShieldIcon, label: 'Segurança e Senha', action: () => router.push('security') },
            ]
        },
        {
            title: 'Gestão da Clínica',
            items: [
                { id: 'financial', icon: CreditCardIcon, label: 'Financeiro', action: () => router.push('financial') },
                { id: 'reports', icon: BarChartIcon, label: 'Relatórios', action: () => router.push('reports/managerial') },
            ]
        },
        {
            title: 'Preferências',
            items: [
                { 
                    id: 'theme', 
                    icon: theme === 'dark' ? MoonIcon : SunIcon, 
                    label: 'Modo Escuro', 
                    action: toggleTheme,
                    isToggle: true,
                    toggleValue: theme === 'dark'
                },
                { id: 'help', icon: HelpCircleIcon, label: 'Ajuda e Suporte', action: () => {} },
            ]
        }
    ];

    return (
        <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
            {/* Profile Header */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-md shrink-0">
                    RM
                </div>
                <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">Dr. Ricardo Martins</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">Fisioterapeuta Chefe</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">Plano Premium</p>
                </div>
            </div>

            {/* Menu Groups */}
            <div className="space-y-6">
                {menuGroups.map((group, idx) => (
                    <div key={idx}>
                        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-2">
                            {group.title}
                        </h3>
                        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                            {group.items.map((item, itemIdx) => {
                                const Icon = item.icon;
                                return (
                                    <button 
                                        key={item.id}
                                        onClick={item.action}
                                        className={`w-full flex items-center gap-4 p-4 text-left active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors ${itemIdx !== group.items.length - 1 ? 'border-b border-slate-100 dark:border-slate-700' : ''}`}
                                    >
                                        <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-xl shrink-0">
                                            <Icon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                                        </div>
                                        <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                                            {item.label}
                                        </span>
                                        {item.isToggle ? (
                                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${item.toggleValue ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-600'}`}>
                                                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${item.toggleValue ? 'translate-x-4' : 'translate-x-0'}`} />
                                            </div>
                                        ) : (
                                            <ChevronRightIcon className="w-5 h-5 text-slate-400 shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Logout Button */}
            <button className="w-full flex items-center justify-center gap-2 p-4 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-2xl font-bold active:scale-[0.98] transition-transform">
                <LogOutIcon className="w-5 h-5" />
                Sair da Conta
            </button>
        </div>
    );
}
