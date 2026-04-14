
import React, { useState, useEffect, createContext, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { RouterContext } from './hooks/useRouter';
import { useSession } from './lib/auth-client';
import DashboardPage from './app/page';
import LoginPage from './components/LoginPage';
import CommandPalette from './components/CommandPalette';

// Pages are loaded dynamically to avoid bundle bloat
const PatientsPage = React.lazy(() => import('./app/patients/page'));
const AgendaPage = React.lazy(() => import('./app/agenda/page'));
const AgendaSettingsPage = React.lazy(() => import('./app/agenda/settings/page'));
const FinancialPage = React.lazy(() => import('./app/financial/page'));
const ExecutiveReportPage = React.lazy(() => import('./app/reports/executive/page'));
const TelemedicinePage = React.lazy(() => import('./app/telemedicine/page'));
const PosturalAnalysisPage = React.lazy(() => import('./app/analysis/postural/page'));
const ClinicalTestsPage = React.lazy(() => import('./app/clinical-tests/page'));
const WikiPage = React.lazy(() => import('./app/wiki/page'));
const AiPlansPage = React.lazy(() => import('./app/ai-plans/page'));
const WorkoutsPage = React.lazy(() => import('./app/workouts/page'));
const WaitlistPage = React.lazy(() => import('./app/waitlist/page'));
const TasksPage = React.lazy(() => import('./app/tasks/page'));

// Gestão & Financeiro
const CashFlowPage = React.lazy(() => import('./app/financial/cashflow/page'));
const DrePage = React.lazy(() => import('./app/financial/dre/page'));
const PayablesReceivablesPage = React.lazy(() => import('./app/financial/payables-receivables/page'));
const ReceiptsPage = React.lazy(() => import('./app/financial/receipts/page'));
const AccountsPage = React.lazy(() => import('./app/financial/accounts/page'));
const BillingPage = React.lazy(() => import('./app/financial/billing/page'));
const SimulatorPage = React.lazy(() => import('./app/financial/simulator/page'));
const CRMPage = React.lazy(() => import('./app/crm/page'));
const CRMDashboardPage = React.lazy(() => import('./app/crm/dashboard/page'));
const WhatsAppCRMPage = React.lazy(() => import('./app/crm/whatsapp/page'));
const StockPage = React.lazy(() => import('./app/stock/page'));
const StaffPage = React.lazy(() => import('./app/staff/page'));

// Engajamento
const CommunicationsPage = React.lazy(() => import('./app/communications/page'));
const GamificationPage = React.lazy(() => import('./app/gamification/page'));
const EventsPage = React.lazy(() => import('./app/events/page'));

// Cadastros
const ServicesPage = React.lazy(() => import('./app/services/page'));
const PackagesPage = React.lazy(() => import('./app/packages/page'));
const ExercisesPage = React.lazy(() => import('./app/exercises/page'));
const EquipmentsPage = React.lazy(() => import('./app/equipments/page'));
const ProvidersPage = React.lazy(() => import('./app/providers/page'));
const FormsPage = React.lazy(() => import('./app/forms/page'));
const TemplatesPage = React.lazy(() => import('./app/templates/page'));
const GoalsPage = React.lazy(() => import('./app/goals/page'));
const ContractsPage = React.lazy(() => import('./app/contracts/page'));
const DocumentsPage = React.lazy(() => import('./app/documents/page'));
const HolidaysPage = React.lazy(() => import('./app/holidays/page'));
const AssessmentTemplatesPage = React.lazy(() => import('./app/reports/assessment-templates/page'));

// Dynamic Routes
const EvolutionPage = React.lazy(() => import('./app/patients/[id]/evolution/page'));
const AssessmentNewPage = React.lazy(() => import('./app/assessments/new/page'));
const PatientDetails = React.lazy(() => import('./components/PatientDetails'));

// Inteligência
const ManagerialPage = React.lazy(() => import('./app/reports/managerial/page'));
const ClinicalReportPage = React.lazy(() => import('./app/reports/clinical/page'));
const PerformancePage = React.lazy(() => import('./app/reports/performance/page'));
const AttendancePage = React.lazy(() => import('./app/reports/attendance/page'));
const BirthdaysPage = React.lazy(() => import('./app/reports/birthdays/page'));
const MonitoringPage = React.lazy(() => import('./app/monitoring/page'));

// Configurações
const SettingsPage = React.lazy(() => import('./app/settings/page'));
const SecurityPage = React.lazy(() => import('./app/security/page'));
const MobileSimulatorPage = React.lazy(() => import('./app/mobile-simulator/page'));

import MobileAppLayout from './components/MobileAppLayout';
import MobileDashboard from './components/MobileDashboard';
import MobileMenu from './components/MobileMenu';
import { ErrorBoundary } from './components/ErrorBoundary';

export const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

const App = () => {
    // Bypass authentication for preview
    const session = { user: { name: 'Admin', email: 'admin@fisioflow.com' } };
    const isPending = false;
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isMobileAppMode, setIsMobileAppMode] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setIsMobileAppMode(window.location.search.includes('mode=app'));
        }
    }, []);

    if (isPending) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 font-black text-slate-400 uppercase tracking-widest text-[10px] animate-pulse">Carregando FisioFlow...</p>
            </div>
        );
    }

    if (!session) {
        return <LoginPage />;
    }

    const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

    const routerAdapter = {
        push: (path: string) => setCurrentPage(path.replace('/', '') || 'dashboard'),
        back: () => setCurrentPage('dashboard'),
    };

    const renderContent = () => {
        const baseRoute = currentPage.split('?')[0];

        if (baseRoute.startsWith('patients/') && baseRoute.endsWith('/evolution')) {
            const id = baseRoute.split('/')[1];
            return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Evolução...</div>}><EvolutionPage params={{ id }} /></Suspense>;
        }

        if (baseRoute.startsWith('patients/') && !baseRoute.endsWith('/evolution')) {
            const id = baseRoute.split('/')[1];
            return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Paciente...</div>}><PatientDetails patientId={id} onBack={() => setCurrentPage('patients')} /></Suspense>;
        }

        if (baseRoute === 'assessments/new') {
            const urlParams = new URLSearchParams(currentPage.split('?')[1] || '');
            const patientId = urlParams.get('patientId') || undefined;
            const templateId = urlParams.get('templateId') || undefined;
            return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Avaliação...</div>}><AssessmentNewPage searchParams={{ patientId, templateId }} /></Suspense>;
        }

        switch (baseRoute) {
            case 'dashboard': return <DashboardPage />;
            case 'patients': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Pacientes...</div>}><PatientsPage /></Suspense>;
            case 'agenda': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Agenda...</div>}><AgendaPage /></Suspense>;
            case 'tasks': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Tarefas...</div>}><TasksPage /></Suspense>;
            case 'menu': return <MobileMenu />;
            case 'agenda/settings': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Configurações da Agenda...</div>}><AgendaSettingsPage /></Suspense>;
            case 'financial': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Financeiro...</div>}><FinancialPage /></Suspense>;
            
            // Área Clínica
            case 'telemedicine': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Telemedicina...</div>}><TelemedicinePage /></Suspense>;
            case 'analysis/postural': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Avaliação Postural...</div>}><PosturalAnalysisPage /></Suspense>;
            case 'clinical-tests': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Testes Clínicos...</div>}><ClinicalTestsPage /></Suspense>;
            case 'wiki': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Wiki...</div>}><WikiPage /></Suspense>;
            case 'ai-plans': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Planos de Tratamento...</div>}><AiPlansPage /></Suspense>;
            case 'workouts': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Monitor Remoto...</div>}><WorkoutsPage /></Suspense>;
            case 'waitlist': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Lista de Espera...</div>}><WaitlistPage /></Suspense>;

            // Nova Rota para o Dashboard Executivo
            case 'reports/executive': 
                return (
                    <Suspense fallback={<div className="p-12 text-center text-slate-400">Gerando Relatório Executivo...</div>}>
                        {/* Simulando a passagem de props do Next.js 16 */}
                        <ExecutiveReportPage searchParams={Promise.resolve({ period: 'month' })} />
                    </Suspense>
                );
            case 'reports/managerial': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ManagerialPage /></Suspense>;
            case 'reports/clinical': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ClinicalReportPage /></Suspense>;
            case 'reports/performance': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><PerformancePage /></Suspense>;
            case 'reports/attendance': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><AttendancePage /></Suspense>;
            case 'reports/birthdays': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><BirthdaysPage /></Suspense>;
            case 'monitoring': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><MonitoringPage /></Suspense>;

            // Gestão & Financeiro
            case 'financial/cashflow': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><CashFlowPage /></Suspense>;
            case 'financial/dre': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><DrePage /></Suspense>;
            case 'financial/payables-receivables': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><PayablesReceivablesPage /></Suspense>;
            case 'financial/receipts': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ReceiptsPage /></Suspense>;
            case 'financial/accounts': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><AccountsPage /></Suspense>;
            case 'financial/billing': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><BillingPage /></Suspense>;
            case 'financial/simulator': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><SimulatorPage /></Suspense>;
            case 'crm': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><CRMPage /></Suspense>;
            case 'crm/whatsapp': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><WhatsAppCRMPage /></Suspense>;
            case 'crm/dashboard': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><CRMDashboardPage /></Suspense>;
            case 'stock': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><StockPage /></Suspense>;
            case 'staff': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><StaffPage /></Suspense>;

            // Engajamento
            case 'communications': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><CommunicationsPage /></Suspense>;
            case 'gamification': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><GamificationPage /></Suspense>;
            case 'events': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><EventsPage /></Suspense>;

            // Cadastros
            case 'services': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ServicesPage /></Suspense>;
            case 'packages': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><PackagesPage /></Suspense>;
            case 'exercises': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ExercisesPage /></Suspense>;
            case 'equipments': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><EquipmentsPage /></Suspense>;
            case 'providers': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ProvidersPage /></Suspense>;
            case 'forms': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><FormsPage /></Suspense>;
            case 'templates': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><TemplatesPage /></Suspense>;
            case 'goals': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><GoalsPage /></Suspense>;
            case 'contracts': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><ContractsPage /></Suspense>;
            case 'documents': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><DocumentsPage /></Suspense>;
            case 'holidays': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><HolidaysPage /></Suspense>;
            case 'reports/assessment-templates': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><AssessmentTemplatesPage /></Suspense>;
                
            // Configurações
            case 'settings': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><SettingsPage /></Suspense>;
            case 'security': return <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}><SecurityPage /></Suspense>;

            default: return <DashboardPage />;
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            <RouterContext.Provider value={routerAdapter}>
                <ErrorBoundary>
                    {currentPage === 'mobile-simulator' ? (
                        <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando Simulador...</div>}>
                            <MobileSimulatorPage />
                        </Suspense>
                    ) : isMobileAppMode ? (
                        <MobileAppLayout currentPage={currentPage} onNavigate={setCurrentPage}>
                            {currentPage === 'dashboard' ? (
                                <Suspense fallback={<div className="p-12 text-center text-slate-400">Carregando...</div>}>
                                    <DashboardPage />
                                </Suspense>
                            ) : (
                                <ErrorBoundary>
                                    {renderContent()}
                                </ErrorBoundary>
                            )}
                        </MobileAppLayout>
                    ) : (
                        <div className={`${theme} min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 flex`}>
                            
                            {/* Mobile Menu Overlay */}
                            {isMenuOpen && (
                                <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMenuOpen(false)}></div>
                            )}

                            {/* Sidebar */}
                            <div className={`fixed inset-y-0 left-0 z-50 md:relative shrink-0 transform ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
                                <Sidebar currentPage={currentPage} onNavigate={(p) => { setCurrentPage(p); setIsMenuOpen(false); }} onClose={() => setIsMenuOpen(false)} />
                            </div>

                            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                                <Header currentPage={currentPage} onMenuClick={() => setIsMenuOpen(true)} />
                                <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
                                    <ErrorBoundary>
                                        {renderContent()}
                                    </ErrorBoundary>
                                </main>
                            </div>
                        </div>
                    )}
                </ErrorBoundary>
            </RouterContext.Provider>
        </ThemeContext.Provider>
    );
};

export default App;
