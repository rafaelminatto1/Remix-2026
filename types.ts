// ... (Mantenha as outras interfaces inalteradas até ExecutiveReportData) ...

// --- Shared / Common ---
export interface AIInsight {
  id: string;
  clinicId: string;
  type: "cfo_strategy" | "clinical_summary" | "treatment_plan";
  content: string;
  createdAt: string;
}

export interface AnalyticsStats {
  ltv: number;
  churnRate: number;
  cac: number;
  nps: number;
  totalRevenue: number;
  totalPatients: number;
  chartData: {
    month: string;
    revenue: number;
    expenses: number;
  }[];
}

export interface DemandPrediction {
  nextMonthSessions: number;
  nextMonthRevenue: number;
  trend: "up" | "down" | "stable";
}

export interface StockPrediction {
  id: string;
  name: string;
  weeksLeft: number;
  status: "critical" | "normal";
}

export interface KPI {
  title: string;
  value: string | number;
  trend: number;
  icon: any; // React.ElementType
}

// ... (Outras interfaces existentes) ...

export interface FinancialData {
  month?: string;
  name?: string; // Compatibility with charts
  value?: number; // Compatibility with charts
  revenue: number;
  expenses: number;
  margin: number;
}

export interface FinancialReport {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  chartData: FinancialData[];
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  status: "paid" | "pending";
  paymentMethod?: string;
}

// ... (Staff, Patient, Appointment, etc) ...

export interface PhysioPerformance {
  therapistId: string;
  id?: string; // Compatibility with some services
  name: string;
  appointments?: number;
  sessions?: number; // In api.ts
  total: number; // revenue or score
  revenue?: number; // In api.ts
  rating?: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone?: string;
  commissionRate: number;
  status: "active" | "inactive" | "on_vacation";
  specialties: string[];
  performance?: {
    sessionsMonth: number;
    revenueMonth: number;
    rating: number;
  };
  photo?: string;
  crefito?: string;
  hireDate?: string;
  terminationDate?: string;
  salaryPaymentDay?: number;
  vacationDates?: { start: string; end: string }[];
  absences?: { date: string; reason: string }[];
  university?: { name: string; semester: string };
  contracts?: { id: string; name: string; url: string }[];
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf?: string;
  isActive: boolean;
  createdAt: string;
  tags?: string[];
  condition?: string;
  profession?: string;
  birthDate?: string;
  lastSessionDate?: string;
  status?: "active" | "inactive" | "discharge";
  missedAppointments?: number;
  totalSessions?: number;
  address?: {
    zipCode?: string;
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  emergencyContact?: {
    name?: string;
    phone?: string;
    relationship?: string;
  };
  goals?: { id: string; description: string; progress: number }[];
  pathologies?: { id: string; name: string; status: "active" | "resolved" }[];
  surgeries?: { id: string; name: string; date: string }[];
  medicalReturns?: { id: string; date: string; notes: string }[];
  packageSessions?: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  therapistId: string;
  therapistName: string;
  startTime: string; // ISO
  endTime: string; // ISO
  duration: number; // minutes
  status:
    | "scheduled"
    | "confirmed"
    | "cancelled"
    | "completed"
    | "no_show"
    | "pending"
    | "evaluation";
  type: string;
  notes?: string;
  reminderSent?: boolean;
  isPaid?: boolean;
  paymentType?: "avulso" | "pacote";
  sessionValue?: number;
  paymentMethod?: "pix" | "dinheiro" | "debito" | "credito";
}

export interface Session {
  id: string;
  patientId: string;
  appointmentId?: string;
  date: string;
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  evaScore?: number;
  notes?: string;
  painMap?: {
    imageUrl?: string;
    bodyPart?: string;
    points?: PainPoint[];
  };
  customData?: any;
  homeCareExercises?: string[];
  clinicalTests?: string[];
  exercises?: string[]; // From DB
}

export interface Prescription {
  id: string;
  patientId: string;
  createdAt: string;
  items: {
    exerciseId: string;
    exerciseName: string;
    sets: string;
    reps: string;
    notes?: string;
  }[];
}

export interface Exercise {
  id: string;
  name: string;
  categoryName: string;
  subCategory?: string;
  difficulty: "easy" | "medium" | "hard";
  description: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  indications: string[];
  contraindications: string[];
  equipment?: string[];
}

export interface Package {
  id: string;
  name: string;
  sessionsCount: number;
  price: number;
  validityDays: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  lastRestock: string;
}

export type LeadStatus = "new" | "contacted" | "scheduled" | "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: string;
  interest?: string;
  status: LeadStatus;
  createdAt: string;
}

export interface RankingEntry {
  patientId: string;
  patientName: string;
  points: number;
  level: number;
  streak: number;
  badges: string[];
}

export interface WaitlistEntry {
  id: string;
  patientName: string;
  phone?: string;
  priority: "normal" | "high" | "urgent";
  preferredDays: string[];
  preferredPeriods: string[];
  createdAt: string;
  status?: "waiting" | "offered" | "scheduled";
}

export interface DashboardKPIs {
  activePatients: number;
  monthlyRevenue: number;
  occupancyRate: number;
  noShowRate: number;
  confirmationRate: number;
  appointmentsToday: number;
  revenueChart: any[];
}

export interface ExecutiveReportData {
  date: string;
  kpis: DashboardKPIs & { previousPeriodComparison?: any };
  financial: FinancialReport;
  performance: PhysioPerformance[];
  clinical: {
    totalActiveTreatments: number;
    dischargesThisMonth: number;
    avgPainReduction: number;
    treatmentSuccessRate: number;
    topDiagnoses: { name: string; count: number }[];
  };
  marketing: {
    cac: number;
    ltv: number;
    avgLtv?: number; // In api.ts
    churnRate: number;
    leadConversionRate: number;
    newLeads?: number; // In api.ts
    nps?: number;
    acquisitionChannels?: { name: string; value: number }[];
  };
  healthScore: {
    score: number;
    dimensions: {
      financial: number;
      clinical: number;
      operational: number;
      marketing: number;
      satisfaction: number;
    };
  };
  // New Fields for Enhanced Executive Dashboard
  projections: {
    nextMonthRevenue: number;
    ebitda: number;
    runRate: number;
  };
}

// ... (Mantenha Postural Analysis, Pain Map, Assessment Engine, Assets) ...

export interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

export type PoseLandmarks = {
  nose?: Landmark;
  leftEye?: Landmark;
  rightEye?: Landmark;
  leftEar?: Landmark;
  rightEar?: Landmark;
  leftShoulder?: Landmark;
  rightShoulder?: Landmark;
  leftElbow?: Landmark;
  rightElbow?: Landmark;
  leftWrist?: Landmark;
  rightWrist?: Landmark;
  leftHip?: Landmark;
  rightHip?: Landmark;
  leftKnee?: Landmark;
  rightKnee?: Landmark;
  leftAnkle?: Landmark;
  rightAnkle?: Landmark;
  c7?: Landmark;
  l5?: Landmark;
  leftHeel?: Landmark;
  rightHeel?: Landmark;
};

export interface PostureMetrics {
  headTiltDeg?: number;
  shoulderHeightDiff?: number;
  pelvicTiltDeg?: number;
  trunkLeanDeg?: number;
  kneeValgus?: { left: number; right: number };
  scapularAsymmetry?: number;
  anklePronationEstimate?: { left: number; right: number };
  spineDeviation?: number;
  forwardHead?: number;
  thoracicKyphosis?: number;
  lumbarLordosis?: number;
}

export interface PosturalAssessment {
  id: string;
  patientId: string;
  date: string;
  images: {
    front?: string;
    side?: string;
    back?: string;
  };
  landmarks: {
    front?: PoseLandmarks;
    side?: PoseLandmarks;
    back?: PoseLandmarks;
  };
  metrics: PostureMetrics;
  status: "draft" | "completed";
  notes?: string;
}

export interface PainPoint {
  id: string;
  x: number;
  y: number;
  angle: number;
  intensity: number;
  type: string;
  muscleGroup?: string;
  notes?: string;
  agravantes?: string[];
  aliviantes?: string[];
}

export interface AssessmentField {
  id: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "select"
    | "checkbox"
    | "scale_10"
    | "range_motion"
    | "body_map";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  min?: number;
  max?: number;
  suffix?: string;
  helperText?: string;
}

export interface AssessmentStep {
  id: string;
  title: string;
  fields: AssessmentField[];
}

export interface AssessmentTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  steps: AssessmentStep[];
}

export type AnnotationType = "pan" | "ruler" | "angle" | "arrow" | "circle" | "text";

export interface AnnotationPoint {
  x: number;
  y: number;
}

export interface Annotation {
  id: string;
  type: AnnotationType;
  points: AnnotationPoint[];
  color: string;
  strokeWidth: number;
  text?: string;
  metadata?: any;
}

export interface AnnotationVersion {
  id: string;
  assetId: string;
  versionNumber: number;
  data: Annotation[];
  thumbnailUrl?: string;
  createdAt: string;
  createdBy: string;
}

export interface Asset {
  id: string;
  clinicId: string;
  patientId?: string;
  sessionId?: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  thumbnailUrl?: string;
  type: "image" | "video" | "pdf";
  status: "uploading" | "processing" | "ready" | "error";
  hash?: string;
  metadata?: any;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: "admin" | "physio" | "receptionist";
  clinicId: string;
  photoURL?: string;
  settings?: any;
}

export interface SoapEvolution {
  id: string;
  patientId: string;
  date: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  clinicId: string;
  therapistId: string;
  createdAt: string; // ISO string from Firestore Timestamp
}

export type ConversationChannel = "whatsapp" | "website_chat";
export type ConversationStatus = "open" | "resolved" | "pending";

export interface Conversation {
  id: string;
  clinicId: string;
  channel: ConversationChannel;
  patientId?: string;
  leadId?: string;
  visitorId?: string; // Para website_chat
  patientName: string;
  contactPhone?: string; // Para WhatsApp
  status: ConversationStatus;
  lastMessageAt: any;
  lastMessagePreview: string;
  unreadCount: number;
  assignedTo?: string; // UID do colaborador
  createdAt: any;
  updatedAt?: any;
}

export interface Message {
  id: string;
  conversationId: string;
  clinicId: string;
  direction: "inbound" | "outbound";
  type: "text" | "image" | "audio" | "document";
  body: string;
  mediaUrl?: string;
  waMessageId?: string; // ID da Meta
  senderUid?: string; // Se outbound
  senderName?: string;
  status: "sent" | "delivered" | "read" | "failed";
  sentAt: any;
  deliveredAt?: any;
  readAt?: any;
}

export interface Automation {
  id: string;
  clinicId: string;
  name: string;
  trigger: string; // ex: 'new_lead', 'appointment_confirmed'
  action: "send_whatsapp" | "assign_lead";
  templateName?: string;
  messageBody?: string;
  isActive: boolean;
  createdAt: any;
}

// --- Web Speech API Types ---
export interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

export interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

export interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

export interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

// --- Form Types ---
export interface PatientFormData {
  fullName: string;
  email?: string;
  phone: string;
  cpf?: string;
  birthDate?: string;
  profession?: string;
  zipCode?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  emergencyRelation?: string;
}

export interface WaitlistFormData {
  patientName: string;
  phone?: string;
  priority: "normal" | "high" | "urgent";
  days: string[];
  periods: string[];
}

export interface TransactionFormData {
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  status: "paid" | "pending";
  clinicId: string;
}
