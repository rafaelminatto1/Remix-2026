
// ... existing imports ...
import { 
    ExecutiveReportData, 
    Patient, 
    Appointment, 
    Session, 
    FinancialReport, 
    PhysioPerformance, 
    DashboardKPIs,
    WaitlistEntry,
    Exercise,
    Package,
    Lead,
    Product,
    RankingEntry,
    StaffMember,
    Transaction,
    Prescription,
    AnnotationVersion,
    PosturalAssessment
} from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ... (Mantenha as variáveis MOCK_PATIENTS, MOCK_APPOINTMENTS, etc. inalteradas) ...
let MOCK_PATIENTS: Patient[] = [
    { id: '1', name: 'Ana Silva', email: 'ana@email.com', phone: '11999991234', isActive: true, createdAt: '2023-01-10', tags: ['Pós-Op', 'Joelho'], condition: 'LCA', profession: 'Arquiteta', birthDate: '1990-05-15' },
    { id: '2', name: 'Carlos Oliveira', email: 'carlos@email.com', phone: '11988887777', isActive: true, createdAt: '2023-02-15', tags: ['Dor Lombar'], condition: 'Hérnia de Disco', profession: 'Engenheiro', birthDate: '1985-08-20' },
    { id: '3', name: 'Beatriz Costa', email: 'bia@email.com', phone: '11977776666', isActive: false, createdAt: '2022-11-05', tags: ['Gestante', 'Pilates'], condition: 'Lombalgia Gestacional', profession: 'Advogada', birthDate: '1992-03-10' },
];

let MOCK_APPOINTMENTS: Appointment[] = [
    { id: '1', patientId: '1', patientName: 'Ana Silva', therapistId: 't1', therapistName: 'Dr. Pedro', startTime: new Date().toISOString().split('T')[0] + 'T14:00:00', endTime: new Date().toISOString().split('T')[0] + 'T15:00:00', duration: 60, status: 'scheduled', type: 'Fisioterapia' },
    { id: '2', patientId: '2', patientName: 'Carlos Oliveira', therapistId: 't2', therapistName: 'Dra. Sofia', startTime: new Date().toISOString().split('T')[0] + 'T10:00:00', endTime: new Date().toISOString().split('T')[0] + 'T11:00:00', duration: 60, status: 'confirmed', type: 'Pilates' },
];

let MOCK_TRANSACTIONS: Transaction[] = [
    { id: '1', description: 'Consulta Inicial - Ana Silva', amount: 250.00, type: 'income', category: 'Consultas', date: '2024-03-10', status: 'paid' },
    { id: '2', description: 'Aluguel Sala 01', amount: 1500.00, type: 'expense', category: 'Aluguel', date: '2024-03-05', status: 'paid' },
];

let MOCK_SERVICES = [
    { id: '1', name: 'Fisioterapia Traumato-Ortopédica', category: 'Reabilitação', duration: 60, price: 150.00, color: 'bg-blue-500' },
    { id: '2', name: 'Pilates Solo/Aparelhos', category: 'Pilates', duration: 50, price: 120.00, color: 'bg-purple-500' },
    { id: '3', name: 'Osteopatia', category: 'Terapia Manual', duration: 45, price: 250.00, color: 'bg-amber-500' },
    { id: '4', name: 'Recovery (Botas + Massagem)', category: 'Recovery', duration: 30, price: 100.00, color: 'bg-emerald-500' },
];

let MOCK_EQUIPMENTS = [
    { id: '1', name: 'Aparelho de Ultrassom', category: 'Eletroterapia', status: 'Ativo', nextMaintenance: '2024-05-10', lastMaintenance: '2023-11-10' },
    { id: '2', name: 'Maca Elétrica', category: 'Mobiliário', status: 'Ativo', nextMaintenance: '2024-12-01', lastMaintenance: '2023-12-01' },
    { id: '3', name: 'Laser Terapêutico', category: 'Eletroterapia', status: 'Manutenção', nextMaintenance: '2023-11-20', lastMaintenance: '2023-05-20' },
];

let MOCK_PROVIDERS = [
    { id: '1', name: 'FisioMed Equipamentos', category: 'Equipamentos', contactPerson: 'Carlos Silva', email: 'vendas@fisiomed.com', phone: '(11) 3333-4444' },
    { id: '2', name: 'OrtoBraz Materiais', category: 'Insumos', contactPerson: 'Ana Paula', email: 'contato@ortobraz.com', phone: '(11) 5555-6666' },
    { id: '3', name: 'Clinica Radiologia X', category: 'Parceiro Clínico', contactPerson: 'Dr. Roberto', email: 'exames@radiox.com', phone: '(11) 7777-8888' },
];

let MOCK_TEMPLATES = [
    { id: '1', title: 'Avaliação Joelho Padrão', shortcut: '/av-joelho', category: 'Avaliação', content: 'Paciente refere dor anterior em joelho D. Edema ++/4+. ADM passiva limitada em flexão (90º). Teste de Lachman negativo.' },
    { id: '2', title: 'Evolução Pós-Op Imediato', shortcut: '/po-imediato', category: 'Evolução', content: 'Realizada crioterapia (20min), mobilização patelar e exercícios isométricos de quadríceps. Paciente tolerou bem.' },
    { id: '3', title: 'Alta Fisioterapêutica', shortcut: '/alta', category: 'Conclusão', content: 'Paciente recebe alta fisioterapêutica por atingir objetivos traçados: ausência de dor, ADM completa e retorno ao esporte.' },
];

let MOCK_FORMS = [
    { 
        id: '1', 
        title: 'Avaliação Inicial de Ombro', 
        description: 'Protocolo padrão para queixas de ombro (manguito, impacto).', 
        fields: [
            { id: 'f1', type: 'scale', label: 'Nível de Dor (EVA)', required: true },
            { id: 'f2', type: 'text', label: 'ADM Flexão (Graus)', required: true },
            { id: 'f3', type: 'checkbox', label: 'Testes Especiais Positivos', options: ['Neer', 'Hawkins', 'Jobe'], required: false }
        ] 
    }
];

let MOCK_STAFF: StaffMember[] = [
    { id: 't1', name: 'Dr. Pedro', role: 'Fisioterapeuta', email: 'pedro@fisio.com', phone: '11999990001', commissionRate: 40, status: 'active', specialties: ['Ortopedia', 'Esportiva'], performance: { sessionsMonth: 120, revenueMonth: 18000, rating: 4.9 } },
    { id: 't2', name: 'Dra. Sofia', role: 'Fisioterapeuta', email: 'sofia@fisio.com', phone: '11999990002', commissionRate: 40, status: 'active', specialties: ['Pilates', 'Urogineco'], performance: { sessionsMonth: 140, revenueMonth: 21000, rating: 5.0 } },
];

let MOCK_ANNOTATIONS: AnnotationVersion[] = [];
let MOCK_POSTURAL_ASSESSMENTS: PosturalAssessment[] = [];
let MOCK_EXERCISES: Exercise[] = [
    { id: 'e1', name: 'Agachamento Isométrico na Parede', categoryName: 'Membros Inferiores', subCategory: 'Joelho', difficulty: 'easy', description: 'Encostado na parede, desça até 45-60 graus. Segure por 30-45s. Foco em quadríceps.', videoUrl: 'https://www.youtube.com/watch?v=y-wV4Venusw', indications: ['LCA', 'Condromalácia', 'Artrose'], contraindications: ['Dor Aguda Patelo-Femoral'], equipment: ['Peso do Corpo', 'Parede'] },
    // ... (rest of exercises)
];

let MOCK_SESSIONS: Session[] = [
    { id: '1', patientId: '1', date: '2024-03-10', notes: 'Paciente relatou melhora da dor. Realizamos exercícios de fortalecimento.', painMap: { points: [] }, exercises: [], clinicalTests: [] },
    { id: '2', patientId: '1', date: '2024-03-15', notes: 'Evolução positiva. Aumentamos a carga nos exercícios.', painMap: { points: [] }, exercises: [], clinicalTests: [] },
];

export const api = {
    // ... (Keep patients, appointments, sessions, prescriptions, waitlist, exercises, packages, leads, user, stock, gamification, staff, transactions, annotations, postural as is) ...
    patients: {
        list: async (): Promise<Patient[]> => MOCK_PATIENTS,
        get: async (id: string): Promise<Patient | undefined> => MOCK_PATIENTS.find(p => p.id === id),
        create: async (data: any): Promise<Patient> => {
            const newP = { ...data, id: Date.now().toString(), isActive: true, createdAt: new Date().toISOString() };
            MOCK_PATIENTS.push(newP);
            return newP;
        },
        update: async (id: string, data: any): Promise<Patient | undefined> => {
            MOCK_PATIENTS = MOCK_PATIENTS.map(p => p.id === id ? { ...p, ...data } : p);
            return MOCK_PATIENTS.find(p => p.id === id);
        },
        delete: async (id: string): Promise<void> => {
            MOCK_PATIENTS = MOCK_PATIENTS.filter(p => p.id !== id);
        }
    },
    appointments: {
        list: async (): Promise<Appointment[]> => MOCK_APPOINTMENTS,
        create: async (data: any): Promise<Appointment> => {
            const newA = { ...data, id: Date.now().toString() };
            MOCK_APPOINTMENTS.push(newA);
            return newA;
        },
        update: async (id: string, data: any): Promise<Appointment> => {
            MOCK_APPOINTMENTS = MOCK_APPOINTMENTS.map(a => a.id === id ? { ...a, ...data } : a);
            const updated = MOCK_APPOINTMENTS.find(a => a.id === id) as Appointment;
            
            // Handle package deduction
            if (data.isPaid && data.paymentType === 'pacote' && updated.patientId) {
                const patient = MOCK_PATIENTS.find(p => p.id === updated.patientId);
                if (patient) {
                    const currentSessions = patient.packageSessions || 0;
                    if (currentSessions > 0) {
                        patient.packageSessions = currentSessions - 1;
                    }
                }
            }
            
            return updated;
        },
        delete: async (id: string): Promise<void> => {
            MOCK_APPOINTMENTS = MOCK_APPOINTMENTS.filter(a => a.id !== id);
        }
    },
    sessions: {
        list: async (patientId?: string): Promise<Session[]> => {
            await delay(300);
            return patientId ? MOCK_SESSIONS.filter(s => s.patientId === patientId) : MOCK_SESSIONS;
        },
        get: async (id: string): Promise<Session | null> => {
            await delay(300);
            return MOCK_SESSIONS.find(s => s.id === id) || null;
        },
        getLast: async (patientId: string): Promise<Session | null> => {
            await delay(300);
            const sessions = MOCK_SESSIONS.filter(s => s.patientId === patientId);
            if (sessions.length === 0) return null;
            return sessions.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        },
        create: async (data: any): Promise<Session> => {
            await delay(300);
            const newSession = { ...data, id: Date.now().toString() };
            MOCK_SESSIONS.push(newSession);
            return newSession;
        },
        update: async (id: string, data: any): Promise<Session> => {
            await delay(300);
            MOCK_SESSIONS = MOCK_SESSIONS.map(s => s.id === id ? { ...s, ...data } : s);
            return MOCK_SESSIONS.find(s => s.id === id) as Session;
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_SESSIONS = MOCK_SESSIONS.filter(s => s.id !== id);
        }
    },
    prescriptions: {
        list: async (patientId?: string): Promise<Prescription[]> => [],
        create: async (data: any): Promise<Prescription> => ({ ...data, id: Date.now().toString(), createdAt: new Date().toISOString() })
    },
    services: {
        list: async (): Promise<any[]> => {
            await delay(300);
            return [...MOCK_SERVICES];
        },
        create: async (data: any): Promise<any> => {
            await delay(300);
            const newService = { ...data, id: Date.now().toString() };
            MOCK_SERVICES.push(newService);
            return newService;
        },
        update: async (id: string, data: any): Promise<any> => {
            await delay(300);
            const index = MOCK_SERVICES.findIndex(s => s.id === id);
            if (index > -1) {
                MOCK_SERVICES[index] = { ...MOCK_SERVICES[index], ...data };
                return MOCK_SERVICES[index];
            }
            throw new Error('Service not found');
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_SERVICES = MOCK_SERVICES.filter(s => s.id !== id);
        }
    },
    equipments: {
        list: async (): Promise<any[]> => {
            await delay(300);
            return [...MOCK_EQUIPMENTS];
        },
        create: async (data: any): Promise<any> => {
            await delay(300);
            const newEq = { ...data, id: Date.now().toString() };
            MOCK_EQUIPMENTS.push(newEq);
            return newEq;
        },
        update: async (id: string, data: any): Promise<any> => {
            await delay(300);
            const index = MOCK_EQUIPMENTS.findIndex(s => s.id === id);
            if (index > -1) {
                MOCK_EQUIPMENTS[index] = { ...MOCK_EQUIPMENTS[index], ...data };
                return MOCK_EQUIPMENTS[index];
            }
            throw new Error('Equipment not found');
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_EQUIPMENTS = MOCK_EQUIPMENTS.filter(s => s.id !== id);
        }
    },
    providers: {
        list: async (): Promise<any[]> => {
            await delay(300);
            return [...MOCK_PROVIDERS];
        },
        create: async (data: any): Promise<any> => {
            await delay(300);
            const newProv = { ...data, id: Date.now().toString() };
            MOCK_PROVIDERS.push(newProv);
            return newProv;
        },
        update: async (id: string, data: any): Promise<any> => {
            await delay(300);
            const index = MOCK_PROVIDERS.findIndex(s => s.id === id);
            if (index > -1) {
                MOCK_PROVIDERS[index] = { ...MOCK_PROVIDERS[index], ...data };
                return MOCK_PROVIDERS[index];
            }
            throw new Error('Provider not found');
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_PROVIDERS = MOCK_PROVIDERS.filter(s => s.id !== id);
        }
    },
    templates: {
        list: async (): Promise<any[]> => {
            await delay(300);
            return [...MOCK_TEMPLATES];
        },
        create: async (data: any): Promise<any> => {
            await delay(300);
            const newTemp = { ...data, id: Date.now().toString() };
            MOCK_TEMPLATES.push(newTemp);
            return newTemp;
        },
        update: async (id: string, data: any): Promise<any> => {
            await delay(300);
            const index = MOCK_TEMPLATES.findIndex(s => s.id === id);
            if (index > -1) {
                MOCK_TEMPLATES[index] = { ...MOCK_TEMPLATES[index], ...data };
                return MOCK_TEMPLATES[index];
            }
            throw new Error('Template not found');
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_TEMPLATES = MOCK_TEMPLATES.filter(s => s.id !== id);
        }
    },
    forms: {
        list: async (): Promise<any[]> => {
            await delay(300);
            return [...MOCK_FORMS];
        },
        create: async (data: any): Promise<any> => {
            await delay(300);
            const newForm = { ...data, id: Date.now().toString() };
            MOCK_FORMS.push(newForm);
            return newForm;
        },
        update: async (id: string, data: any): Promise<any> => {
            await delay(300);
            const index = MOCK_FORMS.findIndex(s => s.id === id);
            if (index > -1) {
                MOCK_FORMS[index] = { ...MOCK_FORMS[index], ...data };
                return MOCK_FORMS[index];
            }
            throw new Error('Form not found');
        },
        delete: async (id: string): Promise<void> => {
            await delay(300);
            MOCK_FORMS = MOCK_FORMS.filter(s => s.id !== id);
        }
    },
    reports: {
        dashboard: async (): Promise<DashboardKPIs> => ({
            activePatients: 120,
            monthlyRevenue: 45000,
            occupancyRate: 0.78,
            noShowRate: 0.05,
            confirmationRate: 0.9,
            appointmentsToday: 15,
            revenueChart: []
        }),
        financial: async (): Promise<FinancialReport> => ({
            totalRevenue: 45000,
            totalExpenses: 20000,
            netIncome: 25000,
            chartData: [
                { month: 'Jan', revenue: 40000, expenses: 18000, margin: 22000 },
                { month: 'Fev', revenue: 42000, expenses: 19000, margin: 23000 },
                { month: 'Mar', revenue: 45000, expenses: 20000, margin: 25000 },
                { month: 'Abr', revenue: 48000, expenses: 21500, margin: 26500 },
                { month: 'Mai', revenue: 52000, expenses: 23000, margin: 29000 },
                { month: 'Jun', revenue: 50000, expenses: 22000, margin: 28000 },
            ]
        }),
        executive: async (period: string = 'month'): Promise<ExecutiveReportData> => {
            const dashboard = await api.reports.dashboard();
            const financial = await api.reports.financial();
            const performance = await api.performance.therapists();
            
            let multiplier = 1;
            if (period === 'week') multiplier = 0.25;
            if (period === 'today') multiplier = 0.05;

            const totalRev = 58450 * multiplier;
            const totalExp = 24100 * multiplier;
            const net = totalRev - totalExp;

            return {
                kpis: {
                    ...dashboard,
                    monthlyRevenue: totalRev,
                    activePatients: Math.floor(dashboard.activePatients * (period === 'month' ? 1 : 0.9)), 
                    appointmentsToday: dashboard.appointmentsToday, 
                    previousPeriodComparison: {
                        revenue: totalRev * 0.92, 
                        activePatients: Math.floor(dashboard.activePatients * 0.95)
                    }
                },
                financial: {
                    ...financial,
                    totalRevenue: totalRev,
                    totalExpenses: totalExp,
                    netIncome: net
                },
                performance: performance.map(p => ({
                    ...p,
                    appointments: Math.floor(p.appointments * multiplier)
                })),
                date: new Date().toLocaleDateString('pt-BR'),
                clinical: {
                    totalActiveTreatments: 42,
                    dischargesThisMonth: period === 'month' ? 8 : Math.floor(8 * multiplier),
                    avgPainReduction: 72, 
                    treatmentSuccessRate: 94, 
                    topDiagnoses: [
                        { name: 'Lombalgia', count: Math.floor(15 * multiplier) || 2 },
                        { name: 'Pós-Op LCA', count: Math.floor(8 * multiplier) || 1 },
                        { name: 'Cervicalgia', count: Math.floor(6 * multiplier) || 1 },
                        { name: 'Tendinopatias', count: Math.floor(5 * multiplier) || 1 }
                    ]
                },
                marketing: {
                    cac: 42.50,
                    ltv: 1950.00,
                    churnRate: 3.8,
                    leadConversionRate: 28
                },
                healthScore: {
                    score: 88,
                    dimensions: {
                        financial: 90,
                        clinical: 95,
                        operational: 82,
                        marketing: 75,
                        satisfaction: 98
                    }
                },
                // NOVOS DADOS DE PROJEÇÃO
                projections: {
                    nextMonthRevenue: totalRev * 1.12,
                    ebitda: net * 1.15,
                    runRate: totalRev * (period === 'month' ? 12 : period === 'week' ? 52 : 365)
                }
            };
        }
    },
    performance: {
        therapists: async (): Promise<PhysioPerformance[]> => MOCK_STAFF.map(s => ({ 
            therapistId: s.id, 
            name: s.name, 
            appointments: s.performance?.sessionsMonth || 0,
            total: s.performance?.revenueMonth || 0 
        }))
    },
    waitlist: {
        list: async (): Promise<WaitlistEntry[]> => [],
        findMatches: async (date: string, time: string): Promise<WaitlistEntry[]> => [],
        create: async (data: any): Promise<WaitlistEntry> => ({ ...data, id: Date.now().toString(), createdAt: new Date().toISOString() }),
        update: async (id: string, data: any): Promise<WaitlistEntry> => ({ ...data, id }),
        delete: async (id: string): Promise<void> => {}
    },
    exercises: {
        list: async (): Promise<Exercise[]> => MOCK_EXERCISES,
        create: async (data: any): Promise<Exercise> => {
            const newE = { ...data, id: Date.now().toString() };
            MOCK_EXERCISES.push(newE);
            return newE;
        },
        update: async (id: string, data: any): Promise<Exercise> => {
            MOCK_EXERCISES = MOCK_EXERCISES.map(e => e.id === id ? { ...e, ...data } : e);
            return MOCK_EXERCISES.find(e => e.id === id) as Exercise;
        },
        delete: async (id: string): Promise<void> => {
            MOCK_EXERCISES = MOCK_EXERCISES.filter(e => e.id !== id);
        }
    },
    packages: {
        list: async (): Promise<Package[]> => [],
        create: async (data: any): Promise<Package> => ({ ...data, id: Date.now().toString(), isActive: true }),
        update: async (id: string, data: any): Promise<Package> => ({ ...data, id }),
        delete: async (id: string): Promise<void> => {}
    },
    leads: {
        list: async (): Promise<Lead[]> => [],
        create: async (data: any): Promise<Lead> => ({ ...data, id: Date.now().toString(), status: 'new', createdAt: new Date().toISOString() }),
        moveStage: async (id: string, status: string): Promise<void> => {}
    },
    user: {
        get: async (): Promise<any> => ({ name: 'Admin', email: 'admin@fisio.com', notifications: { reminders: true } }),
        update: async (data: any): Promise<void> => {}
    },
    stock: {
        list: async (): Promise<Product[]> => [],
        create: async (data: any): Promise<Product> => ({ ...data, id: Date.now().toString() }),
        update: async (id: string, data: any): Promise<Product> => ({ ...data, id }),
        delete: async (id: string): Promise<void> => {}
    },
    gamification: {
        ranking: async (): Promise<RankingEntry[]> => []
    },
    staff: {
        list: async (): Promise<StaffMember[]> => MOCK_STAFF,
        create: async (data: any): Promise<StaffMember> => {
            const newS = { ...data, id: Date.now().toString() };
            MOCK_STAFF.push(newS);
            return newS;
        },
        update: async (id: string, data: any): Promise<StaffMember> => {
            MOCK_STAFF = MOCK_STAFF.map(s => s.id === id ? { ...s, ...data } : s);
            return MOCK_STAFF.find(s => s.id === id) as StaffMember;
        },
        delete: async (id: string): Promise<void> => {
            MOCK_STAFF = MOCK_STAFF.filter(s => s.id !== id);
        }
    },
    transactions: {
        list: async (): Promise<Transaction[]> => MOCK_TRANSACTIONS,
        create: async (data: any): Promise<Transaction> => {
            const newT = { ...data, id: Date.now().toString() };
            MOCK_TRANSACTIONS.push(newT);
            return newT;
        },
        update: async (id: string, data: any): Promise<Transaction> => {
            MOCK_TRANSACTIONS = MOCK_TRANSACTIONS.map(t => t.id === id ? { ...t, ...data } : t);
            return MOCK_TRANSACTIONS.find(t => t.id === id) as Transaction;
        },
        delete: async (id: string): Promise<void> => {
            MOCK_TRANSACTIONS = MOCK_TRANSACTIONS.filter(t => t.id !== id);
        }
    },
    annotations: {
        list: async (assetId: string): Promise<AnnotationVersion[]> => {
            return MOCK_ANNOTATIONS.filter(a => a.assetId === assetId).sort((a, b) => b.versionNumber - a.versionNumber);
        },
        create: async (data: any): Promise<AnnotationVersion> => {
            const versions = MOCK_ANNOTATIONS.filter(a => a.assetId === data.assetId);
            const nextVersion = versions.length > 0 ? Math.max(...versions.map(v => v.versionNumber)) + 1 : 1;
            
            const newVersion: AnnotationVersion = {
                id: Date.now().toString(),
                assetId: data.assetId,
                versionNumber: nextVersion,
                data: data.annotations,
                createdAt: new Date().toISOString(),
                createdBy: 'Dr. Usuário',
                thumbnailUrl: data.thumbnailUrl
            };
            MOCK_ANNOTATIONS.push(newVersion);
            return newVersion;
        }
    },
    postural: {
        list: async (patientId: string): Promise<PosturalAssessment[]> => {
            return MOCK_POSTURAL_ASSESSMENTS.filter(a => a.patientId === patientId);
        },
        get: async (id: string): Promise<PosturalAssessment | undefined> => {
            return MOCK_POSTURAL_ASSESSMENTS.find(a => a.id === id);
        },
        create: async (data: Partial<PosturalAssessment>): Promise<PosturalAssessment> => {
            const newAssessment: PosturalAssessment = {
                id: Date.now().toString(),
                patientId: data.patientId!,
                date: new Date().toISOString(),
                images: data.images || {},
                landmarks: data.landmarks || {},
                metrics: data.metrics || {},
                status: 'completed',
                notes: data.notes
            };
            MOCK_POSTURAL_ASSESSMENTS.push(newAssessment);
            return newAssessment;
        }
    }
};
