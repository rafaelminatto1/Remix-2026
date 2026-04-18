#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# FisioFlow — Setup inicial Firebase após migração para São Paulo
# Executar UMA VEZ após criar o projeto ou migrar de região.
#
# Pré-requisitos:
#   - firebase CLI instalado e autenticado (firebase login)
#   - gcloud CLI instalado e autenticado (gcloud auth login)
#   - PROJECT_ID correto abaixo
#   - ADMIN_UID preenchido com o UID do usuário administrador
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

PROJECT_ID="gen-lang-client-0712485137"
REGION="southamerica-east1"
DB_ID="fisioflow-sp"
ADMIN_UID=""   # <-- preencher com o UID do admin (Firebase Auth Console)

echo "==> [1/7] Verificando autenticação Firebase..."
firebase use "$PROJECT_ID"

# ─── 1. Criar banco Firestore em São Paulo ────────────────────────────────────
echo ""
echo "==> [2/7] Criando banco Firestore '$DB_ID' em $REGION..."
firebase firestore:databases:create "$DB_ID" \
  --location "$REGION" \
  --project "$PROJECT_ID" || echo "    (já existe, ignorando)"

# ─── 2. Deploy das Security Rules ────────────────────────────────────────────
echo ""
echo "==> [3/7] Fazendo deploy das Firestore Security Rules..."
firebase deploy --only firestore:rules --project "$PROJECT_ID"

echo ""
echo "==> [3b/7] Fazendo deploy dos Firestore Indexes..."
firebase deploy --only firestore:indexes --project "$PROJECT_ID"

echo ""
echo "==> [3c/7] Fazendo deploy das Storage Rules..."
firebase deploy --only storage --project "$PROJECT_ID"

# ─── 3. Deploy do Hosting ─────────────────────────────────────────────────────
echo ""
echo "==> [4/7] Build e deploy do Hosting..."
npm run build
firebase deploy --only hosting --project "$PROJECT_ID"

# ─── 4. Configurar Secrets das Cloud Functions ───────────────────────────────
echo ""
echo "==> [5/7] Configurando secrets das Cloud Functions..."
echo "    (você será solicitado a digitar os valores)"

read -rp "WHATSAPP_ACCESS_TOKEN: " WA_TOKEN
echo "$WA_TOKEN" | firebase functions:secrets:set WHATSAPP_ACCESS_TOKEN --project "$PROJECT_ID"

read -rp "WHATSAPP_PHONE_NUMBER_ID: " WA_PHONE_ID
echo "$WA_PHONE_ID" | firebase functions:secrets:set WHATSAPP_PHONE_NUMBER_ID --project "$PROJECT_ID"

read -rp "WHATSAPP_WEBHOOK_VERIFY_TOKEN: " WA_WEBHOOK_TOKEN
echo "$WA_WEBHOOK_TOKEN" | firebase functions:secrets:set WHATSAPP_WEBHOOK_VERIFY_TOKEN --project "$PROJECT_ID"

# ─── 5. Deploy das Cloud Functions ───────────────────────────────────────────
echo ""
echo "==> [5b/7] Fazendo deploy das Cloud Functions..."
firebase deploy --only functions --project "$PROJECT_ID"

# ─── 6. BigQuery — criar dataset fisioflow_analytics em São Paulo ─────────────
echo ""
echo "==> [6/7] Criando dataset BigQuery 'fisioflow_analytics' em $REGION..."
gcloud config set project "$PROJECT_ID"
bq --location="$REGION" mk \
  --dataset \
  --description "Analytics do FisioFlow — agendamentos e métricas clínicas" \
  "${PROJECT_ID}:fisioflow_analytics" || echo "    (já existe, ignorando)"

# Criar tabela de agendamentos com schema
bq mk \
  --table \
  --time_partitioning_field=createdAt \
  "${PROJECT_ID}:fisioflow_analytics.appointments" \
  id:STRING,patientId:STRING,clinicId:STRING,date:STRING,time:STRING,status:STRING,type:STRING,isPaid:BOOLEAN,sessionValue:FLOAT,createdAt:TIMESTAMP \
  || echo "    (tabela já existe, ignorando)"

# ─── 7. Setar role de admin para o usuário administrador ─────────────────────
echo ""
echo "==> [7/7] Configurando role de admin..."

if [ -z "$ADMIN_UID" ]; then
  echo "    ATENÇÃO: ADMIN_UID não preenchido."
  echo "    Para setar manualmente, use o Firebase Console ou chame a Cloud Function 'setAdminRole'."
  echo "    Você pode obter o UID em: Firebase Console → Authentication → Users"
else
  echo "    Setando custom claim role='admin' para UID: $ADMIN_UID"
  # Usar Admin SDK via node script inline
  node -e "
    const admin = require('firebase-admin');
    admin.initializeApp({ projectId: '$PROJECT_ID' });
    admin.auth().setCustomUserClaims('$ADMIN_UID', { role: 'admin', clinicId: 'default' })
      .then(() => { console.log('    Custom claims setados com sucesso!'); process.exit(0); })
      .catch(e => { console.error('    Erro:', e.message); process.exit(1); });
  " || echo "    Falha no node script. Use o Firebase Console."
fi

# ─── Resumo ───────────────────────────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║  FisioFlow — Setup concluído!                            ║"
echo "╠══════════════════════════════════════════════════════════╣"
echo "║  ✅ Banco Firestore: $DB_ID ($REGION)"
echo "║  ✅ Security Rules: Firestore + Storage"
echo "║  ✅ Indexes: Firestore"
echo "║  ✅ Hosting: Firebase Hosting"
echo "║  ✅ Cloud Functions: southamerica-east1"
echo "║  ✅ BigQuery: fisioflow_analytics"
echo "╠══════════════════════════════════════════════════════════╣"
echo "║  PRÓXIMOS PASSOS MANUAIS:                                ║"
echo "║  1. Firebase Console → Auth → Authorized Domains         ║"
echo "║     Adicionar domínio de produção                        ║"
echo "║  2. Firebase Console → Extensions → Trigger Email        ║"
echo "║     Configurar SMTP (Gmail ou SendGrid)                  ║"
echo "║  3. Meta Developers → Webhook URL para WhatsApp:         ║"
echo "║     https://$REGION-$PROJECT_ID.cloudfunctions.net/whatsappWebhook"
echo "║  4. Verificar reCAPTCHA no Firebase App Check            ║"
echo "╚══════════════════════════════════════════════════════════╝"
