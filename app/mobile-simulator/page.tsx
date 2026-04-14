'use client';

import React, { useState, useEffect } from 'react';
import { SmartphoneIcon, XIcon, ExternalLinkIcon } from '../../components/Icons';
import { useRouter } from '../../hooks/useRouter';

export default function MobileSimulatorPage() {
    const router = useRouter();
    const [iframeUrl, setIframeUrl] = useState('');

    useEffect(() => {
        // Set the iframe URL to the current origin to load the app
        setIframeUrl(window.location.origin + '?mode=app');
    }, []);

    return (
        <div className="fixed inset-0 bg-slate-900 z-[100] flex flex-col">
            {/* Header */}
            <div className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <SmartphoneIcon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h1 className="text-white font-bold">Simulador Mobile (App Store Preview)</h1>
                        <p className="text-slate-400 text-xs">Visualize como o sistema completo funciona no celular</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => window.open('/', '_blank')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <ExternalLinkIcon className="w-4 h-4" />
                        Abrir em Nova Aba
                    </button>
                    <button 
                        onClick={() => router.push('dashboard')}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Simulator Area */}
            <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-slate-900">
                {/* iPhone Frame */}
                <div className="relative w-[390px] h-[844px] bg-black rounded-[55px] shadow-2xl border-[14px] border-slate-800 overflow-hidden ring-1 ring-white/10">
                    {/* Dynamic Island / Notch */}
                    <div className="absolute top-0 inset-x-0 h-7 flex justify-center z-50 pointer-events-none">
                        <div className="w-32 h-7 bg-black rounded-b-3xl"></div>
                    </div>
                    
                    {/* Iframe */}
                    {iframeUrl && (
                        <iframe 
                            src={iframeUrl}
                            className="w-full h-full bg-white"
                            style={{ border: 'none' }}
                            title="Mobile App Simulator"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
