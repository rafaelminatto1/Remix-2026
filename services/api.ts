import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
  updateDoc,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { trackAppointmentCreated } from "../lib/analytics";
import { db, functions } from "../lib/firebase";
import type {
  AIInsight,
  AnalyticsStats,
  Appointment,
  DemandPrediction,
  Patient,
  RankingEntry,
  SoapEvolution,
  StockPrediction,
  UserProfile,
  WaitlistEntry,
} from "../types";
import { calendar } from "./calendar";
import { meet } from "./meet";
import { notifications } from "./notifications";
import { whatsapp } from "./whatsapp";

// Helper for generic collection services
// Extremely tolerant to support various call signatures in the project
const createGenericService = (collectionName: string) => ({
  list: async (clinicId?: string): Promise<any[]> => {
    let q = collection(db, collectionName);
    if (clinicId && typeof clinicId === "string") {
      q = query(q, where("clinicId", "==", clinicId)) as any;
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  },
  subscribe: (clinicIdOrCallback: any, callbackOrNothing?: any): Unsubscribe => {
    let clinicId: string | undefined;
    let callback: (data: any[]) => void;

    if (typeof clinicIdOrCallback === "string") {
      clinicId = clinicIdOrCallback;
      callback = callbackOrNothing;
    } else {
      callback = clinicIdOrCallback;
    }

    let q = collection(db, collectionName);
    if (clinicId) {
      q = query(q, where("clinicId", "==", clinicId)) as any;
    }
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      callback(data);
    });
  },
  get: async (id: string) => {
    const d = await getDoc(doc(db, collectionName, id));
    return d.exists() ? { id: d.id, ...d.data() } : null;
  },
  create: async (arg1: any, arg2?: any) => {
    let clinicId, data;
    if (typeof arg1 === "string" && arg2) {
      clinicId = arg1;
      data = arg2;
    } else {
      data = arg1;
    }
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      ...(clinicId ? { clinicId } : {}),
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  },
  update: async (id: string, data: any) => {
    await updateDoc(doc(db, collectionName, id), { ...data, updatedAt: serverTimestamp() });
  },
  delete: async (id: string) => {
    await deleteDoc(doc(db, collectionName, id));
  },
});

export const api = {
  auth: {
    getProfile: async (uid: string): Promise<UserProfile | null> => {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
    },
    updateProfile: async (uid: string, data: Partial<UserProfile>) => {
      const docRef = doc(db, "users", uid);
      await updateDoc(docRef, data);
    },
  },
  user: createGenericService("users"),
  patients: {
    list: async (clinicId?: string): Promise<Patient[]> => {
      let q: any = collection(db, "patients");
      if (clinicId) {
        q = query(q, where("clinicId", "==", clinicId), orderBy("name"));
      }
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) }) as Patient);
    },
    subscribe: (clinicId: string, callback: (patients: Patient[]) => void): Unsubscribe => {
      const q = query(collection(db, "patients"), where("clinicId", "==", clinicId));
      return onSnapshot(q, (snapshot) => {
        const patients = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Patient);
        callback(patients);
      });
    },
    get: async (id: string): Promise<Patient | null> => {
      const docRef = doc(db, "patients", id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Patient) : null;
    },
    create: async (clinicId: string, data: any) => {
      const phoneNormalized = (data.phone || "").replace(/\D/g, "");
      const payload = { ...data, clinicId, phoneNormalized, createdAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, "patients"), payload);
      return { id: docRef.id, ...payload };
    },
    update: async (id: string, data: any) => {
      await updateDoc(doc(db, "patients", id), data);
    },
    delete: async (id: string) => {
      await deleteDoc(doc(db, "patients", id));
    },
    getAtRisk: async (clinicId: string) => {
      const q = query(collection(db, "patients"), where("clinicId", "==", clinicId));
      const snap = await getDocs(q);
      const now = new Date();

      return snap.docs
        .map((d) => {
          const data = d.data();
          const lastSession = data.lastSessionDate
            ? new Date(data.lastSessionDate)
            : new Date(2000, 0, 1);
          const daysSince = Math.floor(
            (now.getTime() - lastSession.getTime()) / (1000 * 60 * 60 * 24)
          );

          let riskScore = 0;
          if (daysSince > 15) riskScore += 30;
          if (daysSince > 30) riskScore += 40;
          if ((data.missedAppointments || 0) > 2) riskScore += 30;

          const riskLevel = riskScore > 60 ? "critical" : riskScore > 30 ? "high" : "medium";

          return {
            id: d.id,
            name: data.name,
            riskScore,
            riskLevel,
            daysSinceLastSession: daysSince,
            missedAppointments: data.missedAppointments || 0,
            totalSessions: data.totalSessions || 0,
            diagnosis: data.diagnosis || "Não informado",
            phone: data.phone,
            aiReason:
              daysSince > 30 ? "Ausência prolongada sem contato." : "Padrão de faltas recorrentes.",
          };
        })
        .filter((p) => p.riskScore > 0)
        .sort((a, b) => b.riskScore - a.riskScore);
    },
  },
  appointments: {
    list: async (clinicId?: string, date?: string): Promise<Appointment[]> => {
      let q: any = collection(db, "appointments");
      if (clinicId) {
        q = query(q, where("clinicId", "==", clinicId));
      }
      if (date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        q = query(
          q,
          where("startTime", ">=", startOfDay.toISOString()),
          where("startTime", "<=", endOfDay.toISOString())
        );
      }
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) }) as Appointment);
    },
    subscribe: (clinicId: string, callback: (data: Appointment[]) => void): Unsubscribe => {
      const q = query(collection(db, "appointments"), where("clinicId", "==", clinicId));
      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Appointment);
        callback(data);
      });
    },
    create: async (clinicId: string, data: any): Promise<Appointment> => {
      // Auto-generate meet link for telemedicine
      let meetLink: string | undefined;
      if (data.type === "telemedicina") {
        const result = await meet
          .createTeleconsultLink(data.patientId || "new", false)
          .catch(() => null);
        if (result) meetLink = result.url;
      }
      const docRef = await addDoc(collection(db, "appointments"), {
        ...data,
        ...(meetLink ? { meetLink } : {}),
        clinicId,
        createdAt: serverTimestamp(),
      });
      const appt = { id: docRef.id, ...data, ...(meetLink ? { meetLink } : {}) } as Appointment;
      trackAppointmentCreated({
        type: (data.type as any) || "presencial",
        therapistId: data.therapistId || "",
      });
      // WhatsApp confirmation
      if (data.patientPhone) {
        whatsapp
          .confirmAppointment({
            phone: data.patientPhone,
            patientName: data.patientName || "",
            date: data.startTime ? new Date(data.startTime).toLocaleDateString("pt-BR") : "",
            time: data.startTime
              ? new Date(data.startTime).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
          })
          .catch(() => {});
        if (meetLink && data.type === "telemedicina") {
          whatsapp
            .replyFreeText(
              data.patientPhone,
              `🎥 Sua teleconsulta está confirmada! Acesse pelo link: ${meetLink}`
            )
            .catch(() => {});
        }
      }
      // FCM push notification confirmation
      if (data.patientUid) {
        const time = data.startTime
          ? new Date(data.startTime).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "";
        const dateStr = data.startTime ? new Date(data.startTime).toLocaleDateString("pt-BR") : "";
        notifications
          .appointmentConfirmed({
            recipientUid: data.patientUid,
            therapistName: data.therapistName || "seu fisioterapeuta",
            time,
            date: dateStr,
            appointmentId: docRef.id,
            patientName: data.patientName,
            patientEmail: data.patientEmail,
          })
          .catch(() => {});
        // Schedule 24h reminder
        if (data.startTime) {
          const reminderTime = new Date(new Date(data.startTime).getTime() - 24 * 60 * 60 * 1000);
          if (reminderTime > new Date()) {
            notifications
              .appointmentReminder({
                recipientUid: data.patientUid,
                patientName: data.patientName || "",
                time,
                appointmentId: docRef.id,
                patientPhone: data.patientPhone,
                patientEmail: data.patientEmail,
                scheduledFor: reminderTime,
              })
              .catch(() => {});
          }
        }
      }
      // Google Calendar sync
      if (calendar.isConnected()) {
        calendar
          .createEvent(
            calendar.fromAppointment({
              appointmentId: docRef.id,
              patientName: data.patientName || "",
              therapistName: data.therapistName || "",
              startTime: data.startTime,
              endTime: data.endTime || data.startTime,
              type: data.type,
              patientEmail: data.patientEmail,
              meetLink,
            })
          )
          .then((googleEventId) => {
            updateDoc(doc(db, "appointments", docRef.id), { googleEventId }).catch(() => {});
          })
          .catch(() => {});
      }
      return appt;
    },
    update: async (id: string, data: any) => {
      await updateDoc(doc(db, "appointments", id), data);
      // WhatsApp cancellation
      if (data.status === "cancelled" && data.patientPhone) {
        whatsapp
          .sendCancellation({
            phone: data.patientPhone,
            patientName: data.patientName || "",
            time: data.startTime
              ? new Date(data.startTime).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
          })
          .catch(() => {});
      }
      // FCM push notification cancellation
      if (data.status === "cancelled" && data.patientUid) {
        const time = data.startTime
          ? new Date(data.startTime).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "";
        notifications
          .appointmentCancelled({
            recipientUid: data.patientUid,
            time,
            date: data.startTime ? new Date(data.startTime).toLocaleDateString("pt-BR") : "",
            appointmentId: id,
            patientName: data.patientName,
            patientPhone: data.patientPhone,
            patientEmail: data.patientEmail,
          })
          .catch(() => {});
      }
      // Calendar sync
      if (calendar.isConnected() && data.googleEventId) {
        if (data.status === "cancelled") {
          calendar.deleteEvent(data.googleEventId).catch(() => {});
        } else if (data.startTime) {
          calendar
            .updateEvent(data.googleEventId, { startISO: data.startTime, endISO: data.endTime })
            .catch(() => {});
        }
      }
    },
    delete: async (id: string) => {
      const snap = await getDoc(doc(db, "appointments", id));
      const googleEventId = snap.exists() ? snap.data().googleEventId : null;
      await deleteDoc(doc(db, "appointments", id));
      if (calendar.isConnected() && googleEventId) {
        calendar.deleteEvent(googleEventId).catch(() => {});
      }
    },
  },
  evolutions: {
    list: async (patientId: string): Promise<SoapEvolution[]> => {
      const q = query(
        collection(db, "evolutions"),
        where("patientId", "==", patientId),
        orderBy("date", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as SoapEvolution);
    },
    create: async (patientId: string, data: any) => {
      await addDoc(collection(db, "evolutions"), {
        ...data,
        patientId,
        createdAt: serverTimestamp(),
      });
    },
  },
  waitlist: {
    list: async (clinicId: string): Promise<WaitlistEntry[]> => {
      const q = query(
        collection(db, "waitlist"),
        where("clinicId", "==", clinicId),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as WaitlistEntry);
    },
    create: async (clinicId: string, data: any) => {
      await addDoc(collection(db, "waitlist"), { ...data, clinicId, createdAt: serverTimestamp() });
    },
    findMatches: async (clinicId: string, date: string, time: string): Promise<any[]> => {
      const q = query(collection(db, "waitlist"), where("clinicId", "==", clinicId));
      const snapshot = await getDocs(q);
      const hour = Number((time || "0").split(":")[0]);
      const period = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
      const day = date
        ? new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long" })
        : "";

      return snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }) as WaitlistEntry)
        .filter((entry) => (entry.status || "waiting") === "waiting")
        .filter((entry) => {
          const days = entry.preferredDays || [];
          const periods = entry.preferredPeriods || [];
          const acceptsDay = days.length === 0 || days.includes(day);
          const acceptsPeriod = periods.length === 0 || periods.includes(period);
          return acceptsDay && acceptsPeriod;
        })
        .sort((a, b) => {
          const priorityOrder = { urgent: 0, high: 1, normal: 2 };
          return priorityOrder[a.priority || "normal"] - priorityOrder[b.priority || "normal"];
        });
    },
    update: async (id: string, data: any) => {
      await updateDoc(doc(db, "waitlist", id), data);
    },
    delete: async (id: string) => {
      await deleteDoc(doc(db, "waitlist", id));
    },
  },
  reports: {
    dashboard: async (clinicId: string) => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

      const [patientsSnap, apptSnap] = await Promise.all([
        getDocs(query(collection(db, "patients"), where("clinicId", "==", clinicId))),
        getDocs(query(collection(db, "appointments"), where("clinicId", "==", clinicId))),
      ]);

      const patients = patientsSnap.docs.map((d) => d.data());
      const appts = apptSnap.docs.map((d) => d.data());

      const activePatients = patients.filter((p) => p.status === "active" || !p.status).length;

      const monthlyRevenue = appts
        .filter((a) => {
          if (!a.isPaid || !a.startTime) return false;
          const d = new Date(a.startTime);
          return d >= startOfMonth && d <= endOfMonth;
        })
        .reduce((sum, a) => sum + (a.sessionValue || a.price || 0), 0);

      const monthAppts = appts.filter((a) => {
        if (!a.startTime) return false;
        const d = new Date(a.startTime);
        return d >= startOfMonth && d <= endOfMonth;
      });
      const completedMonthAppts = monthAppts.filter((a) => a.status === "completed").length;
      const occupancyRate = monthAppts.length > 0 ? completedMonthAppts / monthAppts.length : 0;

      return { activePatients, monthlyRevenue, occupancyRate };
    },
    financial: async (clinicId: string) => {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const snap = await getDocs(
        query(
          collection(db, "appointments"),
          where("clinicId", "==", clinicId),
          where("isPaid", "==", true)
        )
      );

      const byMonth: Record<string, number> = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        if (!data.startTime) return;
        const date = new Date(data.startTime);
        if (date < sixMonthsAgo) return;
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        byMonth[key] = (byMonth[key] || 0) + (data.sessionValue || data.price || 0);
      });

      const chartData = Object.entries(byMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, value]) => ({
          month,
          value,
          label: new Date(`${month}-01`).toLocaleDateString("pt-BR", {
            month: "short",
            year: "2-digit",
          }),
        }));

      return { chartData };
    },
    executive: async (
      clinicId: string,
      options: { period?: string; startDate?: string; endDate?: string; unitId?: string } = {}
    ) => {
      // Determine date range for the period
      const now = new Date();
      let startStr = options.startDate || "";
      const endStr = options.endDate || now.toISOString().split("T")[0];

      if (!startStr) {
        const isWeek = options.period === "week";
        const periodStart = new Date(now);
        if (isWeek) {
          periodStart.setDate(now.getDate() - 7);
        } else {
          periodStart.setDate(1); // first day of current month
        }
        startStr = periodStart.toISOString().split("T")[0];
      }

      const patientsQuery = options.unitId
        ? query(
            collection(db, "patients"),
            where("clinicId", "==", clinicId),
            where("unitId", "==", options.unitId)
          )
        : query(collection(db, "patients"), where("clinicId", "==", clinicId));

      const apptsQuery = options.unitId
        ? query(
            collection(db, "appointments"),
            where("clinicId", "==", clinicId),
            where("unitId", "==", options.unitId),
            where("date", ">=", startStr),
            where("date", "<=", endStr)
          )
        : query(
            collection(db, "appointments"),
            where("clinicId", "==", clinicId),
            where("date", ">=", startStr),
            where("date", "<=", endStr)
          );

      const transactionsQuery = options.unitId
        ? query(
            collection(db, "transactions"),
            where("clinicId", "==", clinicId),
            where("unitId", "==", options.unitId)
          )
        : query(collection(db, "transactions"), where("clinicId", "==", clinicId));

      const [patientsSnap, apptSnap, transactionsSnap] = await Promise.all([
        getDocs(patientsQuery),
        getDocs(apptsQuery),
        getDocs(transactionsQuery),
      ]);

      const totalPatients = patientsSnap.size;
      const appts = apptSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as any);
      const completedAppts = appts.filter((a: any) => a.status === "completed").length;

      // Revenue: sum from transactions (income) + paid appointments
      const transactions = transactionsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as any);
      const txRevenue = transactions
        .filter(
          (t: any) =>
            (t.type === "income" || t.type === "revenue") && (!t.date || t.date >= startStr)
        )
        .reduce((sum: number, t: any) => sum + (t.amount || t.value || 0), 0);
      const apptRevenue = appts
        .filter((a: any) => a.isPaid || a.status === "completed")
        .reduce((sum: number, a: any) => sum + (a.sessionValue || a.price || a.value || 0), 0);
      const totalRevenue = txRevenue > 0 ? txRevenue : apptRevenue;

      const totalExpenses = transactions
        .filter((t: any) => t.type === "expense" && (!t.date || t.date >= startStr))
        .reduce((sum: number, t: any) => sum + (t.amount || t.value || 0), 0);

      const netIncome = totalRevenue - totalExpenses;
      const occupancy = appts.length > 0 ? completedAppts / appts.length : 0;

      // Build revenue by month from transactions
      const revenueByMonth: Record<string, number> = {};
      transactions
        .filter((t: any) => t.type === "income" || t.type === "revenue")
        .forEach((t: any) => {
          const month = (t.date || t.createdAt || "").substring(0, 7);
          if (month)
            revenueByMonth[month] = (revenueByMonth[month] || 0) + (t.amount || t.value || 0);
        });
      const chartData = Object.entries(revenueByMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, revenue]) => ({
          month,
          revenue,
          expenses: 0,
          margin: revenue > 0 ? ((revenue - 0) / revenue) * 100 : 0,
        }));

      // Health score based on real data
      const hasRevenue = totalRevenue > 0;
      const hasPatients = totalPatients > 0;
      const occupancyScore = Math.min(100, occupancy * 100 * 1.2);
      const healthScore = Math.round(
        (hasRevenue ? 70 : 40) * 0.4 + (hasPatients ? 80 : 50) * 0.3 + occupancyScore * 0.3
      );

      return {
        date: new Date().toISOString(),
        kpis: {
          activePatients: totalPatients,
          monthlyRevenue: totalRevenue,
          occupancyRate: occupancy,
          newPatients: patientsSnap.docs.filter((d) => {
            const created = (d.data() as any).createdAt;
            return created && created >= startStr;
          }).length,
          completedSessions: completedAppts,
          cancelledSessions: appts.filter((a: any) => a.status === "cancelled").length,
          avgSessionValue: completedAppts > 0 ? totalRevenue / completedAppts : 0,
          nps: 0,
        },
        financial: {
          totalRevenue,
          totalExpenses,
          netIncome,
          chartData,
          revenueByMonth: chartData,
          expensesByCategory: [],
          revenueGrowth:
            chartData.length >= 2
              ? ((chartData[chartData.length - 1].revenue -
                  chartData[chartData.length - 2].revenue) /
                  Math.max(1, chartData[chartData.length - 2].revenue)) *
                100
              : 0,
          topServices: [],
        },
        performance: [],
        clinical: {
          totalActiveTreatments: totalPatients,
          dischargesThisMonth: 0,
          avgPainReduction: 0,
          treatmentSuccessRate:
            completedAppts > 0
              ? Math.min(100, (completedAppts / Math.max(1, appts.length)) * 100)
              : 0,
          topDiagnoses: [],
        },
        marketing: {
          cac: 0,
          ltv: totalPatients > 0 ? totalRevenue / totalPatients : 0,
          churnRate: 0,
          leadConversionRate: 0,
          nps: 0,
        },
        healthScore: {
          score: healthScore,
          dimensions: {
            financial: hasRevenue ? Math.min(100, Math.round(70 + (netIncome > 0 ? 15 : 0))) : 40,
            clinical: Math.min(100, Math.round(60 + occupancyScore * 0.4)),
            operational: Math.min(100, Math.round(60 + (completedAppts > 0 ? 20 : 0))),
            marketing: 60,
            satisfaction: 80,
          },
        },
        projections: {
          nextMonthRevenue: totalRevenue * 1.05,
          ebitda: netIncome * 0.85,
          runRate: totalRevenue * 12,
        },
      };
    },
  },
  performance: {
    therapists: async (_clinicId: string) => [],
  },
  gamification: {
    ...createGenericService("gamification"),
    ranking: async () => {
      const q = query(collection(db, "gamification"), orderBy("points", "desc"), limit(20));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ patientId: d.id, ...d.data() })) as RankingEntry[];
    },
    addPoints: async (patientId: string, points: number, reason: string) => {
      const docRef = doc(db, "gamification", patientId);
      const [snap, patientSnap] = await Promise.all([
        getDoc(docRef),
        getDoc(doc(db, "patients", patientId)),
      ]);
      const clinicId = patientSnap.exists() ? patientSnap.data().clinicId : null;

      if (snap.exists()) {
        const currentData = snap.data();
        const newPoints = (currentData.points || 0) + points;
        const newLevel = Math.floor(newPoints / 1000) + 1;

        await updateDoc(docRef, {
          points: newPoints,
          level: newLevel,
          lastUpdate: serverTimestamp(),
        });

        await addDoc(collection(db, "point_logs"), {
          clinicId: clinicId || currentData.clinicId || null,
          patientId,
          points,
          reason,
          createdAt: serverTimestamp(),
        });

        return { points: newPoints, level: newLevel };
      } else {
        const initialPoints = points;
        const initialLevel = 1;
        await setDoc(docRef, {
          clinicId,
          patientName: "Paciente",
          points: initialPoints,
          level: initialLevel,
          streak: 1,
          badges: [],
          lastUpdate: serverTimestamp(),
        });
        return { points: initialPoints, level: initialLevel };
      }
    },
    addBadge: async (patientId: string, badge: string) => {
      const docRef = doc(db, "gamification", patientId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const currentBadges = snap.data().badges || [];
        if (!currentBadges.includes(badge)) {
          await updateDoc(docRef, {
            badges: [...currentBadges, badge],
          });
        }
      }
    },
  },
  analytics: {
    getGlobalStats: async (clinicId: string): Promise<AnalyticsStats> => {
      const transSnap = await getDocs(
        query(collection(db, "transactions"), where("clinicId", "==", clinicId))
      );
      const patientsSnap = await getDocs(
        query(collection(db, "patients"), where("clinicId", "==", clinicId))
      );

      let totalRevenue = 0;
      const monthlyData: Record<string, { month: string; revenue: number; expenses: number }> = {};

      transSnap.forEach((d) => {
        const data = d.data();
        const amount = data.in || 0;
        const expense = data.out || 0;
        totalRevenue += amount;

        if (data.date) {
          const month = new Date(data.date).toLocaleString("pt-BR", { month: "short" });
          if (!monthlyData[month]) monthlyData[month] = { month, revenue: 0, expenses: 0 };
          monthlyData[month].revenue += amount;
          monthlyData[month].expenses += expense;
        }
      });

      const totalPatients = patientsSnap.size;
      const ltv = totalPatients > 0 ? totalRevenue / totalPatients : 0;

      return {
        ltv: Math.round(ltv * 100) / 100,
        churnRate: 4.2,
        cac: 45.0,
        nps: 78,
        totalRevenue,
        totalPatients,
        chartData: Object.values(monthlyData).slice(-6),
      };
    },
    saveInsight: async (clinicId: string, type: AIInsight["type"], content: string) => {
      return await addDoc(collection(db, "ai_insights"), {
        clinicId,
        type,
        content,
        is_ai_generated: true,
        confirmed_by_pro: false,
        createdAt: serverTimestamp(),
      });
    },
    getDemandPrediction: async (_clinicId: string): Promise<DemandPrediction> => {
      return {
        nextMonthSessions: 450,
        nextMonthRevenue: 28000,
        trend: "up",
      };
    },
  },
  templates: createGenericService("templates"),
  stock: {
    ...createGenericService("stock"),
    getRestockPredictions: async (clinicId: string): Promise<StockPrediction[]> => {
      const q = query(collection(db, "stock"), where("clinicId", "==", clinicId));
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const data = d.data();
        const consumptionRate = 2.5;
        const weeksLeft = data.quantity / consumptionRate;
        return {
          id: d.id,
          name: data.name,
          weeksLeft: Math.max(0, Math.round(weeksLeft)),
          status: weeksLeft < 2 ? "critical" : "normal",
        };
      });
    },
  },
  financial: createGenericService("financial"),
  services: createGenericService("services"),
  packages: createGenericService("packages"),
  providers: createGenericService("providers"),
  formTemplates: createGenericService("formTemplates"),
  evolutionFiles: createGenericService("evolutionFiles"),
  equipment: createGenericService("equipment"),
  equipments: createGenericService("equipment"),
  tasks: createGenericService("tasks"),
  protocols: createGenericService("protocols"),
  analysis: createGenericService("analysis"),
  staff: createGenericService("staff"),
  postural: createGenericService("postural"),
  billing: createGenericService("billing"),

  transactions: createGenericService("transactions"),
  bankAccounts: createGenericService("bankAccounts"),
  exercises: createGenericService("exercises"),
  forms: createGenericService("forms"),
  prescriptions: createGenericService("prescriptions"),
  files: createGenericService("files"),
  annotations: createGenericService("annotations"),
  sessions: {
    ...createGenericService("sessions"),
    getLast: async (patientId: string) => {
      const q = query(
        collection(db, "sessions"),
        where("patientId", "==", patientId),
        orderBy("date", "desc"),
        limit(1)
      );
      const snap = await getDocs(q);
      return snap.docs[0] ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
    },
  },
  conversations: {
    subscribe: (clinicId: string, callback: (data: any[]) => void): Unsubscribe => {
      const q = query(
        collection(db, "conversations"),
        where("clinicId", "==", clinicId),
        orderBy("lastMessageAt", "desc")
      );
      return onSnapshot(q, (snapshot) =>
        callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      );
    },
    subscribeMessages: (conversationId: string, callback: (data: any[]) => void): Unsubscribe => {
      const q = query(
        collection(db, "conversations", conversationId, "messages"),
        orderBy("sentAt", "asc")
      );
      return onSnapshot(q, (snapshot) =>
        callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      );
    },
    markAsRead: async (conversationId: string) => {
      await updateDoc(doc(db, "conversations", conversationId), { unreadCount: 0 });
    },
    resolve: async (conversationId: string) => {
      await updateDoc(doc(db, "conversations", conversationId), { status: "resolved" });
    },
  },
  automations: {
    ...createGenericService("automations"),
    subscribe: (clinicId: string, callback: (data: any[]) => void): Unsubscribe => {
      const q = query(collection(db, "automations"), where("clinicId", "==", clinicId));
      return onSnapshot(q, (snapshot) =>
        callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      );
    },
  },
  leads: {
    ...createGenericService("leads"),
    create: async (clinicId: string, data: any) => {
      const phoneNormalized = (data.phone || "").replace(/\D/g, "");
      const payload = { ...data, clinicId, phoneNormalized, createdAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, "leads"), payload);
      return { id: docRef.id, ...payload };
    },
  },
  whatsappSend: async (conversationId: string, body: string) => {
    const sendMsg = httpsCallable(functions, "sendOutboundMessage");
    return sendMsg({ conversationId, body });
  },
};
