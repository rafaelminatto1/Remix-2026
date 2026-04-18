# Análise de Tecnologias, Performance e Custos - FisioFlow Dashboard

Este relatório documenta a análise da base de código atual do projeto FisioFlow, mapeando a stack tecnológica, bibliotecas, extensões e funções do Firebase utilizadas. Além disso, apresenta um plano prático com melhorias focadas na redução de custos e otimização de performance no Google Cloud Platform (GCP) e Firebase.

---

## 1. Stack Tecnológica Atual

A base de código utiliza um ecossistema moderno focado no Firebase e no ecossistema React.

**Frontend:**
- **Framework:** React 19.2.0 (com suporte ao React Compiler/Actions)
- **Bundler:** Vite 8.0.8 (aproveitando o Rolldown para builds ultra rápidos)
- **Estilização:** Tailwind CSS v4.2.2 (usando o novo Oxide engine, `@theme`, e container queries)
- **State Management:** Context API (como apontado no relatorio comparativo)
- **Data Fetching:** TanStack Query v5 (react-query) configurado
- **Bibliotecas Visuais/Utilitários:** Recharts, Lucide React, react-hook-form, zod, sonner
- **IA & Biomecânica:** `@genkit-ai` (v1.32) para LLMs, `@mediapipe/pose` para análise postural, `react-webcam`.

**Backend (Firebase & GCP):**
- **Hosting:** Firebase Hosting.
- **Banco de Dados:** Cloud Firestore (com `persistentLocalCache` habilitado no `lib/firebase.ts` para suporte offline).
- **Armazenamento:** Firebase Cloud Storage.
- **Autenticação:** Firebase Auth.
- **Backend Lógico:** Cloud Functions for Firebase v2 (Node.js 22).
- **Data Connect:** O Firebase Data Connect (Cloud SQL - PostgreSQL) está configurado no diretório `dataconnect/`, mas o projeto principal ainda opera fortemente no Firestore.

---

## 2. Bibliotecas e Extensões Firebase em Uso

### Extensões Instaladas (`firebase.json` e `.firebaserc`)
O projeto faz bom uso do [Firebase Extensions](https://firebase.google.com/products/extensions) para evitar "reinventar a roda" e ter menos código para manter:
1. **`firestore-send-email`**: Utilizado para enviar e-mails automatizados usando uma coleção `mail`.
2. **`firestore-stripe-payments`**: Preparado para processar assinaturas/faturas do Stripe em sincronia com o Firestore.
3. **`delete-user-data`**: Limpa automaticamente os dados do usuário (em coleções específicas) quando a conta é deletada (Compliance LGPD).
4. **`firestore-bigquery-export`**: Espelha dados do Firestore para o BigQuery automaticamente para análise de dados.

### Cloud Functions Customizadas (`functions/src/index.ts`)
As funções atuais estão operando usando Gen v2 (`onDocumentCreated`, `onRequest`, `onSchedule`, `onCall`), o que é excelente:
- `sendMessage`: Envio de mensagens no omnichannel (WhatsApp).
- `widgetMessage`: Gerenciamento do chat do site.
- `sendDailyExerciseReminders`: Cron job executado às 10h da manhã (usando `onSchedule`) para notificações FCM e WhatsApp.
- `setAdminRole`: Função chamável (`onCall`) para definir claims customizadas de administrador via Firebase Auth.
- `exportToBigQuery`: Uma função **redundante** implementada no código que escuta criações na coleção `appointments` e insere no BigQuery.

---

## 3. Otimizações de Custo e Performance (GCP/Firebase)

Abaixo estão as estratégias de como melhorar os custos e a performance com base na análise do repositório:

### 3.1. Eliminar Redundâncias (Ação Imediata)
- **Problema:** O projeto está usando a extensão oficial `firestore-bigquery-export` e também possui uma função customizada `exportToBigQuery` no `functions/src/index.ts`.
- **Custo Atual:** Você paga 2 vezes pelas leituras e invocações do Cloud Functions para jogar os dados pro BigQuery.
- **Solução:** Remover a função `exportToBigQuery` manual e confiar unicamente na extensão do Firebase, que é mais robusta e barata.

### 3.2. Habilitar Concorrência no Cloud Functions v2
- **Problema:** Por padrão, cada requisição ao Cloud Functions liga uma nova instância isolada. Isso gera muito "Cold Start" (lentidão de 1 a 3 segundos pro usuário) e custos maiores de CPU.
- **Solução:** Cloud Functions v2 roda no Cloud Run e suporta concorrência.
- **Ação:** Configurar `setGlobalOptions({ maxInstances: 10, concurrency: 80 })` no `functions/src/index.ts`. Isso permite que uma única instância de função atenda até 80 usuários simultaneamente, derrubando os custos e quase zerando os Cold Starts em picos de acesso.

### 3.3. Otimizações de Leitura no Firestore
- **Situação:** Como mencionado no `RELATORIO-COMPARATIVO.md`, o modelo NoSQL (Firestore) escala o custo linearmente com cada leitura (ex: ler 500 pacientes custa 500 leituras).
- **Ação (Performance & Custo):**
  1. Aumentar o uso do cache nas requisições do frontend. O `lib/firebase.ts` já ativa o `persistentLocalCache`, o que é perfeito. Certifique-se de usar `getDocsFromCache` quando aplicável.
  2. Implementar paginação (usando `limit` e `startAfter`) nas rotas que buscam listas (agenda, pacientes, fluxo de caixa).

### 3.4. Otimização de Imagens e Bandwidth (Storage / Hosting)
- As regras de `headers` no `firebase.json` já definem um bom `Cache-Control` (`public, max-age=31536000, immutable`) para ativos JS/CSS.
- **GCP Cost Saver:** O tráfego de saída (Egress) do Cloud Storage pode pesar na conta. Como o app faz upload e download pesado de arquivos na clínica (análise postural em vídeo/fotos), você pode usar o **Cloudflare** como CDN na frente do Firebase Hosting, para que o cache das imagens zere o custo de "Network Egress" do GCP.

### 3.5. Divisão de Modelos do Genkit (Custo de IA)
- No `genkit.config.ts`, você definiu os modelos `gemini25Pro` e `gemini25Flash`.
- **Otimização Prática:** Mantenha estritamente o `Gemini 2.5 Flash` (que é muito barato e extremamente rápido) para tarefas como OCR, transcrição (AI Scribe) e Chatbot. Use o `Gemini 2.5 Pro` (mais caro) **apenas** quando precisar de "Deep Thinking" (relatórios executivos e risco de churn), conforme delineado no arquivo de configuração.

### 3.6. Segurança do App Check (`enforceAppCheck`)
- O frontend já está configurando e inicializando o App Check no arquivo `lib/firebase.ts` utilizando o ReCaptcha v3.
- **Vulnerabilidade Detectada:** Embora o frontend peça e gere o token de App Check, as funções HTTPS Callables no `functions/src/index.ts` **não exigem o token**. Alguém usando um terminal (Postman, cURL) pode simular requisições diretamente para as funções.
- **Ação Recomendada:** Em funções críticas (`setAdminRole`, `sendWhatsAppMessage`, `sendOutboundMessage`), ative a exigência definindo `enforceAppCheck: true` nas opções da função.

---

## Conclusão Executiva

A base tecnológica é **extremamente atualizada** (React 19, Vite 8, Tailwind v4, Functions v2, Genkit). A arquitetura é ideal para a fase de produto atual.

**As melhorias ativas que vou aplicar na próxima etapa são:**
1. Habilitar a concorrência global no `functions/src/index.ts` para baratear a computação no GCP.
2. Comentar/Desativar a função manual `exportToBigQuery` no backend para parar de ser cobrado duas vezes pelo mesmo evento, já que a Firebase Extension está ativa.
