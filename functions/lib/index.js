"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportToBigQuery = exports.setAdminRole = exports.sendDailyExerciseReminders = exports.widgetMessage = exports.sendOutboundMessage = exports.whatsappWebhook = exports.processScheduledNotifications = exports.processNotificationQueue = exports.triggerManualReminder = exports.sendAppointmentReminders = exports.submitRemotePostural = exports.getPatientPortalData = exports.generateAiContent = exports.sendWhatsAppMessage = void 0;
const v2_1 = require("firebase-functions/v2");
const https_1 = require("firebase-functions/v2/https");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firestore_1 = require("firebase-functions/v2/firestore");
const admin = __importStar(require("firebase-admin"));
const firestore_2 = require("firebase-admin/firestore");
const date_fns_1 = require("date-fns");
admin.initializeApp();
const db = (0, firestore_2.getFirestore)('fisioflow-sp');
// Configurações globais para todas as funções v2
(0, v2_1.setGlobalOptions)({
    region: 'southamerica-east1',
    memory: '256MiB',
    cpu: 'gcf_gen1',
    concurrency: 1,
    maxInstances: 1, // Mantém o projeto dentro da quota regional de CPU do Cloud Run
});
// ─── Helper: enviar FCM para um usuário via sub-coleção de tokens ─────────────
async function sendFcmToUser(userId, notification, data) {
    const tokenDocs = await db.collection('users').doc(userId).collection('fcmTokens').get();
    const tokens = tokenDocs.docs.map(d => d.id);
    if (tokens.length === 0)
        return;
    const response = await admin.messaging().sendEachForMulticast({ notification, data: data || {}, tokens });
    // Remover tokens inválidos da sub-coleção
    const invalidCodes = ['messaging/invalid-registration-token', 'messaging/registration-token-not-registered'];
    const batch = db.batch();
    let hasBatch = false;
    response.responses.forEach((r, i) => {
        if (!r.success && r.error?.code && invalidCodes.includes(r.error.code)) {
            batch.delete(db.collection('users').doc(userId).collection('fcmTokens').doc(tokens[i]));
            hasBatch = true;
        }
    });
    if (hasBatch)
        await batch.commit();
}
// ─── Helper: enviar WhatsApp via Meta Cloud API ───────────────────────────────
async function sendWhatsApp(phoneNumber, body, templateName, templateParams) {
    const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (!waToken || !phoneNumberId)
        return null;
    const phone = phoneNumber.replace(/\D/g, '');
    const payload = {
        messaging_product: 'whatsapp',
        to: phone.startsWith('55') ? phone : `55${phone}`,
        type: templateName ? 'template' : 'text',
    };
    if (templateName && templateParams) {
        payload.template = {
            name: templateName,
            language: { code: 'pt_BR' },
            components: [{ type: 'body', parameters: templateParams.map(v => ({ type: 'text', text: v })) }],
        };
    }
    else {
        payload.text = { body };
    }
    try {
        const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${waToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return res.ok ? await res.json() : null;
    }
    catch (err) {
        console.error('[sendWhatsApp] Erro:', err);
        return null;
    }
}
exports.sendWhatsAppMessage = (0, https_1.onCall)({
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Login necessário');
    const { phone, body, templateName, templateParams } = request.data || {};
    if (!phone || (!body && !templateName)) {
        throw new https_1.HttpsError('invalid-argument', 'phone e body/templateName são obrigatórios');
    }
    const callerSnap = await db.collection('users').doc(request.auth.uid).get();
    const caller = callerSnap.data();
    if (!caller?.clinicId)
        throw new https_1.HttpsError('permission-denied', 'Perfil sem clínica');
    const result = await sendWhatsApp(String(phone), String(body || ''), templateName ? String(templateName) : undefined, Array.isArray(templateParams) ? templateParams.map(String) : undefined);
    await db.collection('whatsapp_audit').add({
        clinicId: caller.clinicId,
        senderUid: request.auth.uid,
        phoneLast4: String(phone).replace(/\D/g, '').slice(-4),
        templateName: templateName || null,
        sentAt: admin.firestore.FieldValue.serverTimestamp(),
        ok: !!result,
    });
    if (!result) {
        throw new https_1.HttpsError('failed-precondition', 'WhatsApp não configurado ou envio recusado pela Meta');
    }
    return { success: true, result };
});
// ─── Helper: enfileirar e-mail via Firebase Extension Trigger Email ───────────
async function sendEmail(to, subject, html) {
    await db.collection('mail').add({ to, message: { subject, html } });
}
function normalizeAiParts(input) {
    if (typeof input === 'string')
        return [{ text: input }];
    if (!Array.isArray(input))
        throw new https_1.HttpsError('invalid-argument', 'prompt deve ser string ou lista de partes');
    return input.map((part) => {
        if (typeof part === 'string')
            return { text: part };
        if (part && typeof part === 'object')
            return part;
        throw new https_1.HttpsError('invalid-argument', 'Parte de prompt inválida');
    });
}
exports.generateAiContent = (0, https_1.onCall)({
    secrets: ['GEMINI_API_KEY'],
    timeoutSeconds: 120,
    memory: '512MiB',
}, async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Login necessário');
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey)
        throw new https_1.HttpsError('failed-precondition', 'GEMINI_API_KEY não configurada');
    const prompt = request.data?.prompt;
    const model = request.data?.model || process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const parts = normalizeAiParts(prompt);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: {
                temperature: request.data?.temperature ?? 0.3,
            },
        }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
        console.error('[generateAiContent] Gemini error:', payload);
        throw new https_1.HttpsError('internal', 'Falha ao gerar conteúdo de IA');
    }
    const text = payload?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('')
        .trim() || '';
    return { text };
});
exports.getPatientPortalData = (0, https_1.onCall)(async (request) => {
    const patientId = String(request.data?.patientId || '');
    if (!patientId)
        throw new https_1.HttpsError('invalid-argument', 'patientId obrigatório');
    const patientSnap = await db.collection('patients').doc(patientId).get();
    if (!patientSnap.exists)
        throw new https_1.HttpsError('not-found', 'Paciente não encontrado');
    const patient = patientSnap.data();
    const [appointmentsSnap, exercisesSnap, sessionsSnap, gamificationSnap] = await Promise.all([
        db.collection('appointments').where('patientId', '==', patientId).get(),
        db.collection('exercises').where('patientId', '==', patientId).get(),
        db.collection('patient_sessions').where('patientId', '==', patientId).get(),
        db.collection('gamification').doc(patientId).get(),
    ]);
    const appointments = appointmentsSnap.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter((item) => ['scheduled', 'confirmed'].includes(item.status))
        .sort((a, b) => String(a.startTime || '').localeCompare(String(b.startTime || '')))
        .slice(0, 5)
        .map((item) => ({
        id: item.id,
        startTime: item.startTime || null,
        endTime: item.endTime || null,
        status: item.status || '',
        type: item.type || '',
        therapistName: item.therapistName || '',
        meetUrl: item.meetUrl || null,
    }));
    const exercises = exercisesSnap.docs.map(doc => {
        const item = doc.data();
        return {
            id: doc.id,
            name: item.name || item.title || 'Exercício',
            title: item.title || item.name || 'Exercício',
            sets: item.sets || null,
            reps: item.reps || null,
            instructions: item.instructions || '',
            videoUrl: item.videoUrl || null,
        };
    });
    const sessions = sessionsSnap.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, 5)
        .map((item) => ({
        id: item.id,
        date: item.date || null,
        title: item.title || item.type || 'Sessão',
        notes: item.notes || '',
        evaScore: item.evaScore ?? null,
    }));
    return {
        patient: {
            id: patientId,
            name: patient.name || 'Paciente',
            condition: patient.condition || '',
            avatarUrl: patient.avatarUrl || null,
        },
        appointments,
        exercises,
        sessions,
        gamification: gamificationSnap.exists ? gamificationSnap.data() : null,
    };
});
exports.submitRemotePostural = (0, https_1.onCall)(async (request) => {
    const patientId = String(request.data?.patientId || '');
    const images = request.data?.images;
    if (!patientId || !images || typeof images !== 'object') {
        throw new https_1.HttpsError('invalid-argument', 'patientId e images são obrigatórios');
    }
    const patientSnap = await db.collection('patients').doc(patientId).get();
    if (!patientSnap.exists)
        throw new https_1.HttpsError('not-found', 'Paciente não encontrado');
    const patient = patientSnap.data();
    const docRef = await db.collection('postural').add({
        clinicId: patient.clinicId || null,
        patientId,
        images,
        type: 'remote',
        status: 'pending_review',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { id: docRef.id, success: true };
});
// ─────────────────────────────────────────────────────────────────────────────
// sendAppointmentReminders — Cron diário às 8h: lembretes de consulta amanhã
// ─────────────────────────────────────────────────────────────────────────────
exports.sendAppointmentReminders = (0, scheduler_1.onSchedule)({
    schedule: '0 8 * * *',
    timeZone: 'America/Sao_Paulo',
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async () => {
    const tomorrow = (0, date_fns_1.addDays)(new Date(), 1);
    const tomorrowStr = (0, date_fns_1.format)(tomorrow, 'yyyy-MM-dd');
    console.log(`[sendAppointmentReminders] Processando lembretes para ${tomorrowStr}`);
    const snap = await db.collection('appointments')
        .where('date', '==', tomorrowStr)
        .where('status', '==', 'scheduled')
        .where('reminderSent', '!=', true)
        .get();
    if (snap.empty) {
        console.log('[sendAppointmentReminders] Nenhum agendamento.');
        return;
    }
    for (const doc of snap.docs) {
        try {
            const appt = doc.data();
            const patientDoc = await db.collection('patients').doc(appt.patientId || '').get();
            if (!patientDoc.exists)
                continue;
            const patient = patientDoc.data();
            const firstName = patient.name.split(' ')[0];
            const time = appt.time || '';
            // 1. FCM
            if (patient.userUid) {
                await sendFcmToUser(patient.userUid, {
                    title: '📅 Lembrete de Consulta — FisioFlow',
                    body: `Olá, ${firstName}! Você tem consulta amanhã às ${time}.`,
                }, { appointmentId: doc.id });
            }
            // 2. WhatsApp
            if (patient.phone) {
                await sendWhatsApp(patient.phone, `Olá, ${firstName}! 📅 Lembrete: sua consulta é amanhã às ${time}. Responda SIM para confirmar.`);
            }
            // 3. E-mail
            if (patient.email) {
                await sendEmail(patient.email, `Lembrete: Sua consulta é amanhã, ${firstName}! 📅`, generateEmailTemplate(patient.name, time));
            }
            await doc.ref.update({
                reminderSent: true,
                reminderSentAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        catch (err) {
            console.error(`[sendAppointmentReminders] Erro no agendamento ${doc.id}:`, err);
        }
    }
});
// ─────────────────────────────────────────────────────────────────────────────
// triggerManualReminder — Disparo manual via Dashboard para testes
// ─────────────────────────────────────────────────────────────────────────────
exports.triggerManualReminder = (0, https_1.onCall)(async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Login necessário');
    const { appointmentId } = request.data;
    if (!appointmentId)
        throw new https_1.HttpsError('invalid-argument', 'appointmentId obrigatório');
    const apptDoc = await db.collection('appointments').doc(appointmentId).get();
    if (!apptDoc.exists)
        throw new https_1.HttpsError('not-found', 'Agendamento não encontrado');
    const appt = apptDoc.data();
    const patientDoc = await db.collection('patients').doc(appt.patientId || '').get();
    if (!patientDoc.exists)
        throw new https_1.HttpsError('not-found', 'Paciente não encontrado');
    const patient = patientDoc.data();
    if (patient.phone) {
        await sendWhatsApp(patient.phone, `Olá, ${patient.name.split(' ')[0]}! Lembrete da sua consulta às ${appt.time}.`);
    }
    return { success: true };
});
// ─────────────────────────────────────────────────────────────────────────────
// processNotificationQueue — Trigger onCreate: processa notificações imediatas
// ─────────────────────────────────────────────────────────────────────────────
exports.processNotificationQueue = (0, firestore_1.onDocumentCreated)({
    document: 'notificationQueue/{notifId}',
    database: 'fisioflow-sp',
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const notif = snap.data();
    if (!notif || notif.status !== 'pending')
        return;
    if (notif.scheduledFor) {
        const scheduledDate = notif.scheduledFor.toDate
            ? notif.scheduledFor.toDate()
            : new Date(notif.scheduledFor);
        if (scheduledDate > new Date()) {
            console.log(`[processNotificationQueue] Agendado para ${scheduledDate.toISOString()}, pulando.`);
            return;
        }
    }
    await processNotification(snap);
});
// ─────────────────────────────────────────────────────────────────────────────
// processScheduledNotifications — Cron a cada 30min: processa notificações programadas
// ─────────────────────────────────────────────────────────────────────────────
exports.processScheduledNotifications = (0, scheduler_1.onSchedule)({
    schedule: 'every 30 minutes',
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async () => {
    const now = admin.firestore.Timestamp.now();
    const pending = await db.collection('notificationQueue')
        .where('status', '==', 'pending')
        .where('scheduledFor', '<=', now)
        .get();
    console.log(`[processScheduledNotifications] ${pending.size} notificações para processar.`);
    for (const snap of pending.docs) {
        try {
            await processNotification(snap);
        }
        catch (err) {
            console.error(`[processScheduledNotifications] Erro em ${snap.id}:`, err);
            await snap.ref.update({ status: 'failed', error: String(err) });
        }
    }
});
// ─── Lógica central de processamento de notificação ─────────────────────────
async function processNotification(snap) {
    const notif = snap.data();
    if (!notif)
        return;
    const { type, userId, phoneNumber, title, body, data: notifData, templateName, templateParams, to, subject } = notif;
    try {
        if (type === 'fcm' && userId) {
            await sendFcmToUser(userId, { title: title || 'FisioFlow', body: body || '' }, notifData || {});
        }
        if (type === 'whatsapp' && phoneNumber) {
            await sendWhatsApp(phoneNumber, body || '', templateName, templateParams);
        }
        if (type === 'email' && to) {
            const html = generateQueueEmailHtml(title || subject || 'FisioFlow', body || '');
            await sendEmail(to, subject || title || 'FisioFlow', html);
        }
        await snap.ref.update({
            status: 'sent',
            processedAt: admin.firestore.FieldValue.serverTimestamp()
        });
    }
    catch (error) {
        console.error(`[processNotification] Erro em ${snap.id}:`, error);
        await snap.ref.update({
            status: 'failed',
            error: String(error)
        });
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// whatsappWebhook — Recebe confirmações de consulta via WhatsApp
// ─────────────────────────────────────────────────────────────────────────────
exports.whatsappWebhook = (0, https_1.onRequest)({
    secrets: ['WHATSAPP_WEBHOOK_VERIFY_TOKEN']
}, async (req, res) => {
    if (req.method === 'GET') {
        const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
        if (!verifyToken) {
            res.sendStatus(500);
            return;
        }
        const mode = req.query['hub.mode'];
        const token = req.query['hub.verify_token'];
        const challenge = req.query['hub.challenge'];
        if (mode === 'subscribe' && token === verifyToken) {
            res.status(200).send(challenge);
        }
        else {
            res.sendStatus(403);
        }
        return;
    }
    if (req.method === 'POST') {
        res.sendStatus(200);
        try {
            const body = req.body;
            if (body.object !== 'whatsapp_business_account')
                return;
            const changes = body.entry?.[0]?.changes?.[0]?.value;
            if (!changes)
                return;
            const now = admin.firestore.FieldValue.serverTimestamp();
            const phoneNumberId = changes.metadata?.phone_number_id;
            // ── Status updates (delivered/read) ────────────────────────────────────
            for (const status of (changes.statuses || [])) {
                const msgSnap = await db.collectionGroup('messages')
                    .where('waMessageId', '==', status.id).limit(1).get();
                if (!msgSnap.empty) {
                    const upd = { status: status.status };
                    if (status.status === 'delivered')
                        upd.deliveredAt = now;
                    if (status.status === 'read')
                        upd.readAt = now;
                    await msgSnap.docs[0].ref.update(upd);
                }
            }
            // ── Inbound messages ────────────────────────────────────────────────────
            for (const message of (changes.messages || [])) {
                const waMessageId = message.id;
                const fromPhone = message.from;
                const msgType = message.type;
                // Dedup
                const dedupSnap = await db.collectionGroup('messages')
                    .where('waMessageId', '==', waMessageId).limit(1).get();
                if (!dedupSnap.empty)
                    continue;
                let textBody = '';
                if (msgType === 'text')
                    textBody = message.text?.body || '';
                else if (msgType === 'image')
                    textBody = '[Imagem]';
                else if (msgType === 'audio')
                    textBody = '[Áudio]';
                else if (msgType === 'document')
                    textBody = `[Documento: ${message.document?.filename || ''}]`;
                else
                    textBody = `[${msgType}]`;
                const phoneDigits = fromPhone.replace(/\D/g, '');
                const phoneShort = phoneDigits.startsWith('55') ? phoneDigits.slice(2) : phoneDigits;
                const [patSnap1, patSnap2, leadSnap1, leadSnap2] = await Promise.all([
                    db.collection('patients').where('phoneNormalized', '==', phoneDigits).limit(1).get(),
                    db.collection('patients').where('phoneNormalized', '==', phoneShort).limit(1).get(),
                    db.collection('leads').where('phone', '==', phoneDigits).limit(1).get(),
                    db.collection('leads').where('phone', '==', phoneShort).limit(1).get(),
                ]);
                const patientDoc = patSnap1.docs[0] || patSnap2.docs[0];
                const leadDoc = leadSnap1.docs[0] || leadSnap2.docs[0];
                const contactName = patientDoc?.data().name || leadDoc?.data().name || `+${phoneDigits}`;
                const clinicId = patientDoc?.data().clinicId || leadDoc?.data().clinicId || phoneNumberId;
                const existingConv = await db.collection('conversations')
                    .where('contactPhone', '==', phoneDigits)
                    .where('clinicId', '==', clinicId)
                    .where('channel', '==', 'whatsapp')
                    .limit(1).get();
                let convRef;
                if (!existingConv.empty) {
                    convRef = existingConv.docs[0].ref;
                    await convRef.update({
                        lastMessageAt: now,
                        lastMessagePreview: textBody.substring(0, 100),
                        status: 'open',
                        unreadCount: admin.firestore.FieldValue.increment(1),
                        patientId: patientDoc?.id || existingConv.docs[0].data().patientId || null,
                        leadId: leadDoc?.id || existingConv.docs[0].data().leadId || null,
                    });
                }
                else {
                    convRef = await db.collection('conversations').add({
                        clinicId, channel: 'whatsapp',
                        patientId: patientDoc?.id || null,
                        leadId: leadDoc?.id || null,
                        patientName: contactName,
                        contactPhone: phoneDigits,
                        status: 'open',
                        lastMessageAt: now,
                        lastMessagePreview: textBody.substring(0, 100),
                        unreadCount: 1,
                        createdAt: now,
                    });
                }
                await convRef.collection('messages').add({
                    conversationId: convRef.id, clinicId,
                    direction: 'inbound', type: msgType === 'text' ? 'text' : msgType,
                    body: textBody, waMessageId,
                    status: 'delivered', sentAt: now,
                });
                // Confirmação via "SIM" (comportamento existente mantido)
                if (msgType === 'text' && patientDoc) {
                    const text = textBody.toLowerCase().trim();
                    if (['sim', 'confirmar', 'confirmo', 's', '1'].includes(text)) {
                        const today = new Date().toISOString().split('T')[0];
                        const apptSnap = await db.collection('appointments')
                            .where('patientId', '==', patientDoc.id)
                            .where('status', '==', 'scheduled')
                            .where('date', '>=', today)
                            .orderBy('date', 'asc').limit(1).get();
                        if (!apptSnap.empty) {
                            await apptSnap.docs[0].ref.update({ status: 'confirmed', confirmedAt: now, confirmedVia: 'whatsapp' });
                            const pd = patientDoc.data();
                            if (pd.phone)
                                await sendWhatsApp(pd.phone, `✅ Perfeito, ${pd.name.split(' ')[0]}! Sua consulta de ${apptSnap.docs[0].data().date} às ${apptSnap.docs[0].data().time} está confirmada. Até lá! 🙌`);
                        }
                    }
                }
            }
        }
        catch (error) {
            console.error('[whatsappWebhook] Erro:', error);
        }
        return;
    }
    res.sendStatus(405);
});
exports.sendOutboundMessage = (0, https_1.onCall)({
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Login necessário');
    const { conversationId, body } = request.data;
    if (!conversationId || !body)
        throw new https_1.HttpsError('invalid-argument', 'conversationId e body obrigatórios');
    const convSnap = await db.collection('conversations').doc(conversationId).get();
    if (!convSnap.exists)
        throw new https_1.HttpsError('not-found', 'Conversa não encontrada');
    const conv = convSnap.data();
    const callerSnap = await db.collection('users').doc(request.auth.uid).get();
    if (callerSnap.data()?.clinicId !== conv.clinicId)
        throw new https_1.HttpsError('permission-denied', 'Clínica incorreta');
    let waResult = null;
    // WhatsApp: envia pelo Meta API
    if (conv.channel === 'whatsapp' && conv.contactPhone) {
        waResult = await sendWhatsApp(conv.contactPhone, body);
    }
    // website_chat: escreve na sub-coleção — widget vai ler via polling
    const now = admin.firestore.FieldValue.serverTimestamp();
    await db.collection('conversations').doc(conversationId)
        .collection('messages').add({
        conversationId, clinicId: conv.clinicId,
        direction: 'outbound', type: 'text', body,
        waMessageId: waResult?.messages?.[0]?.id || null,
        senderUid: request.auth.uid,
        senderName: callerSnap.data()?.name || 'Equipe',
        status: waResult ? 'sent' : 'sent', // website_chat sempre 'sent'
        sentAt: now,
    });
    await db.collection('conversations').doc(conversationId).update({
        lastMessageAt: now,
        lastMessagePreview: `Você: ${body.substring(0, 80)}`,
        updatedAt: now,
    });
    return { success: true };
});
exports.widgetMessage = (0, https_1.onRequest)(async (req, res) => {
    // CORS para activityfisioterapia.com.br
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
    }
    if (req.method === 'GET') {
        // Polling de respostas: ?conversationId=xxx&after=ISO_TIMESTAMP
        const { conversationId, after } = req.query;
        if (!conversationId) {
            res.status(400).json({ error: 'conversationId required' });
            return;
        }
        const q = db.collection('conversations').doc(conversationId).collection('messages')
            .where('direction', '==', 'outbound')
            .orderBy('sentAt', 'asc');
        const snap = await q.get();
        const messages = snap.docs
            .map(d => ({ id: d.id, ...d.data(), sentAt: d.data().sentAt?.toDate?.()?.toISOString() }))
            .filter(m => !after || (m.sentAt && m.sentAt > after));
        res.json({ messages });
        return;
    }
    if (req.method === 'POST') {
        const { clinicId, visitorId, visitorName, body, conversationId } = req.body;
        if (!clinicId || !body) {
            res.status(400).json({ error: 'clinicId e body obrigatórios' });
            return;
        }
        const now = admin.firestore.FieldValue.serverTimestamp();
        let convRef;
        if (conversationId) {
            convRef = db.collection('conversations').doc(conversationId);
            await convRef.update({
                lastMessageAt: now,
                lastMessagePreview: body.substring(0, 100),
                status: 'open',
                unreadCount: admin.firestore.FieldValue.increment(1),
            });
        }
        else {
            convRef = await db.collection('conversations').add({
                clinicId,
                channel: 'website_chat',
                patientName: visitorName || 'Visitante',
                visitorId: visitorId || null,
                status: 'open',
                lastMessageAt: now,
                lastMessagePreview: body.substring(0, 100),
                unreadCount: 1,
                createdAt: now,
            });
        }
        await convRef.collection('messages').add({
            conversationId: convRef.id, clinicId,
            direction: 'inbound', type: 'text',
            body: body,
            senderName: visitorName || 'Visitante',
            status: 'sent', sentAt: now,
        });
        res.json({ conversationId: convRef.id });
        return;
    }
    res.sendStatus(405);
});
// ─────────────────────────────────────────────────────────────────────────────
// sendDailyExerciseReminders — Cron diário às 10h: engajamento com exercícios
// ─────────────────────────────────────────────────────────────────────────────
exports.sendDailyExerciseReminders = (0, scheduler_1.onSchedule)({
    schedule: '0 10 * * *',
    timeZone: 'America/Sao_Paulo',
    secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']
}, async () => {
    const snap = await db.collection('patients')
        .where('hasActiveExercises', '==', true)
        .get();
    for (const doc of snap.docs) {
        try {
            const patient = doc.data();
            const firstName = patient.name.split(' ')[0];
            const portalLink = `https://gen-lang-client-0712485137.web.app/patient-app?patientId=${doc.id}`;
            if (patient.userUid) {
                await sendFcmToUser(patient.userUid, {
                    title: 'Hora de se mexer! 🧘‍♂️',
                    body: `Olá, ${firstName}! Que tal fazer seus exercícios de hoje? 💪`,
                }, { patientId: doc.id });
            }
            if (patient.phone) {
                await sendWhatsApp(patient.phone, `Olá, ${firstName}! 💪 Hora dos seus exercícios de hoje. Acesse seu portal: ${portalLink}`);
            }
        }
        catch (err) {
            console.error(`[sendDailyExerciseReminders] Erro no paciente ${doc.id}:`, err);
        }
    }
});
// ─────────────────────────────────────────────────────────────────────────────
// setAdminRole — Atribuir role de admin a um usuário
// ─────────────────────────────────────────────────────────────────────────────
exports.setAdminRole = (0, https_1.onCall)(async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Login necessário');
    const callerDoc = await db.collection('users').doc(request.auth.uid).get();
    if (callerDoc.data()?.role !== 'admin') {
        throw new https_1.HttpsError('permission-denied', 'Apenas administradores podem atribuir papéis.');
    }
    const { targetUid, clinicId } = request.data;
    if (!targetUid)
        throw new https_1.HttpsError('invalid-argument', 'targetUid obrigatório');
    const targetClinicId = clinicId || callerDoc.data()?.clinicId;
    if (!targetClinicId)
        throw new https_1.HttpsError('failed-precondition', 'clinicId obrigatório');
    await admin.auth().setCustomUserClaims(targetUid, { role: 'admin', clinicId: targetClinicId });
    await db.collection('users').doc(targetUid).set({
        clinicId: targetClinicId,
        role: 'admin',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return { success: true };
});
// ─────────────────────────────────────────────────────────────────────────────
// exportToBigQuery — Streaming de agendamentos para Analytics
// ─────────────────────────────────────────────────────────────────────────────
const { BigQuery } = require('@google-cloud/bigquery');
const bq = new BigQuery();
const DATASET_ID = 'fisioflow_analytics';
const TABLE_ID = 'appointments';
exports.exportToBigQuery = (0, firestore_1.onDocumentCreated)({ document: 'appointments/{id}', database: 'fisioflow-sp' }, async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const data = snap.data();
    const row = {
        id: snap.id,
        patientId: data.patientId || '',
        clinicId: data.clinicId || '',
        date: data.date || '',
        time: data.time || '',
        status: data.status || 'scheduled',
        type: data.type || 'presencial',
        isPaid: data.isPaid || false,
        sessionValue: data.sessionValue || 0,
        createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
    };
    try {
        await bq.dataset(DATASET_ID).table(TABLE_ID).insert([row]);
    }
    catch (err) {
        console.error('[BigQuery] Falha ao exportar:', JSON.stringify(err));
    }
});
// ─── Templates de e-mail ─────────────────────────────────────────────────────
function generateQueueEmailHtml(title, body) {
    return `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;">
            <div style="background:linear-gradient(135deg,#0ea5e9,#0284c7);padding:32px 20px;text-align:center;border-radius:0 0 24px 24px;">
                <h1 style="color:#fff;font-size:24px;font-weight:800;margin:0;">FisioFlow</h1>
            </div>
            <div style="padding:32px 30px;background:#fff;margin:0 20px;border-radius:0 0 24px 24px;box-shadow:0 4px 20px rgba(0,0,0,.08);">
                <h2 style="color:#0f172a;font-size:18px;margin-top:0;">${title}</h2>
                <p style="color:#475569;line-height:1.7;white-space:pre-line;">${body}</p>
            </div>
            <p style="text-align:center;color:#94a3b8;font-size:12px;padding:16px;">
                FisioFlow · Gestão de Fisioterapia
            </p>
        </div>
    `;
}
function generateEmailTemplate(name, time) {
    return `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;">
            <div style="background:linear-gradient(135deg,#0ea5e9,#0284c7);padding:40px 20px;text-align:center;border-radius:0 0 32px 32px;">
                <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0;">FisioFlow</h1>
            </div>
            <div style="padding:40px 30px;background:#fff;margin-top:-20px;border-radius:24px;box-shadow:0 20px 25px -5px rgba(0,0,0,.1);margin:0 20px;">
                <h2 style="color:#0f172a;">Olá, ${name}!</h2>
                <p style="color:#475569;line-height:1.6;">Lembramos que temos um encontro amanhã às <strong>${time}</strong>.</p>
                <p style="color:#64748b;font-size:14px;">Responda <strong>SIM</strong> no WhatsApp para confirmar, ou entre em contato para remarcar.</p>
            </div>
        </div>
    `;
}
//# sourceMappingURL=index.js.map