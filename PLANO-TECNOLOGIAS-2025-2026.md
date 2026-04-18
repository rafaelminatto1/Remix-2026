# Plano de Modernização Tecnológica — FisioFlow Remix
### Novidades Firebase · Firestore · Genkit · TypeScript · Tailwind · GCloud

> Pesquisa realizada em Abril 2026. Fontes: Firebase Blog, Google Cloud Blog, TypeScript Dev Blog, Tailwind CSS Release Notes.
> O projeto já usa **Tailwind v4.2.2** e já tem o **Data Connect ativo** (`fisio-flow-dc`, `southamerica-east1`).

---

## Resumo Executivo das Descobertas

| Tecnologia | O que é novo | Impacto no Projeto |
|---|---|---|
| **Firebase Data Connect** | Native SQL, Event Triggers, Admin SDKs, Vector Search, Full-text, Transactions | 🔥 Alto — já ativo no projeto |
| **Firebase AI Logic** | Gemini 2.5 Pro/Flash (GA), Thinking, Live API, Grounding, On-device | 🔥 Alto — substituir Gemini 2.0 Flash |
| **Genkit 1.0** | Estável, MCP, multi-agent, streaming melhorado | 🔥 Alto — já em uso |
| **Firestore** | Vector Search KNN, Range filters, Backups 98 dias, CMEK | 🟡 Médio — habilitar Vector Search |
| **Firebase Extensions** | Stripe Payments/Invoices, Algolia, Stream BigQuery | 🟡 Médio — instalar sem código |
| **Firebase App Hosting** | Deploy sem GitHub, preview channels, auto-emulator | 🟡 Médio — substituir Hosting tradicional |
| **TypeScript 5.9** | `import defer`, cache instantiations, melhor performance | 🟠 Baixo — atualizar quando disponível |
| **Tailwind v4** | Oxide engine, container queries, P3 colors | ✅ Já em uso (v4.2.2) |

---

## 1. Firebase Data Connect — Ativar Completamente

### O que é o Data Connect
O projeto **já tem o serviço ativo** (`fisio-flow-dc` em `southamerica-east1`), mas ainda não usa os SDKs gerados. Data Connect é um backend PostgreSQL gerenciado pelo Google (Cloud SQL) com:
- **GraphQL** como linguagem de query (em vez de Firestore SDK direto)
- **SDKs auto-gerados** com tipos TypeScript completos
- **Hooks React/TanStack Query** gerados automaticamente
- **Native SQL** (lançado Março 2026) para queries complexas em SQL puro

### Por que usar junto com Firestore
- **Firestore** = dados em tempo real (agenda, chat, notificações)
- **Data Connect / PostgreSQL** = relatórios, dados financeiros, queries analíticas complexas

### Novidades Mais Relevantes (2025–2026)

#### 1.1 Native SQL (Março 2026) — Mais poderoso
```graphql
# dataconnect/connector/queries.gql

# Relatório financeiro complexo — impossível no Firestore, trivial aqui
query RelatorioFinanceiroClinica($clinicId: UUID!, $mes: String!) {
  _select(
    sql: """
      SELECT 
        DATE_TRUNC('week', data) as semana,
        SUM(valor) as receita,
        COUNT(*) as num_sessoes,
        AVG(valor) as ticket_medio,
        SUM(CASE WHEN status = 'pago' THEN valor ELSE 0 END) as recebido,
        SUM(CASE WHEN status = 'pendente' THEN valor ELSE 0 END) as a_receber
      FROM sessoes
      WHERE clinic_id = $1 
        AND DATE_TRUNC('month', data) = DATE_TRUNC('month', $2::date)
      GROUP BY semana
      ORDER BY semana
    """,
    params: [$clinicId, $mes]
  )
}

# Risco de churn — análise que Firestore não consegue fazer
query PacientesRiscoChurn($clinicId: UUID!, $diasSemSessao: Int!) {
  _select(
    sql: """
      SELECT 
        p.id, p.nome, p.email, p.telefone,
        MAX(s.data) as ultima_sessao,
        NOW() - MAX(s.data) as dias_ausente,
        COUNT(s.id) as total_sessoes
      FROM pacientes p
      LEFT JOIN sessoes s ON s.paciente_id = p.id AND s.clinic_id = p.clinic_id
      WHERE p.clinic_id = $1
      GROUP BY p.id
      HAVING NOW() - MAX(s.data) > ($2 || ' days')::interval
         OR MAX(s.data) IS NULL
      ORDER BY dias_ausente DESC NULLS LAST
    """,
    params: [$clinicId, $diasSemSessao]
  )
}
```

#### 1.2 SDK Gerado com Hooks React + TanStack Query
```typescript
// GERADO AUTOMATICAMENTE pelo Firebase CLI após definir queries.gql
// Importar em componentes:
import { 
  useRelatorioFinanceiroClinica,
  usePacientesRiscoChurn,
  useCreatePaciente,
} from "@dataconnect/generated/react";

// Usar em componentes React:
function FinancialDashboard() {
  const { data, isLoading } = useRelatorioFinanceiroClinica({
    clinicId: currentClinic.id,
    mes: "2026-04-01"
  });
  
  if (isLoading) return <LoadingSpinner />;
  return <RevenueChart data={data?.relatorioFinanceiroClinica} />;
}
```

#### 1.3 Event Triggers (Novembro 2025)
```typescript
// functions/src/dataConnectTriggers.ts
import { onExecutionEvent } from "firebase-functions/v2/dataconnect";

// Dispara quando uma sessão é criada — envia WhatsApp de confirmação
export const onSessaoCriada = onExecutionEvent(
  "fisio-flow-dc",
  "sessao_insert",
  async (event) => {
    const { pacienteId, data, hora } = event.data.mutation.sessao_insert;
    await enviarWhatsAppConfirmacao(pacienteId, data, hora);
  }
);

// Dispara quando paciente é cadastrado — envia email de boas-vindas
export const onPacienteCadastrado = onExecutionEvent(
  "fisio-flow-dc",
  "paciente_insert",
  async (event) => {
    const { email, nome } = event.data.mutation.paciente_insert;
    await enviarEmailBoasVindas(email, nome);
  }
);
```

#### 1.4 Vector Search no Data Connect
```graphql
# Schema com embedding para busca semântica de exercícios
type Exercicio @table {
  nome: String!
  descricao: String!
  instrucoes: String!
  grupoMuscular: String!
  # Embedding gerado automaticamente pelo Vertex AI
  descricaoEmbedding: Vector @col(size: 768)
}

# Inserir exercício com embedding automático
mutation CriarExercicio($nome: String!, $descricao: String!, $instrucoes: String!) {
  exercicio_insert(data: {
    nome: $nome,
    descricao: $descricao,
    instrucoes: $instrucoes,
    descricaoEmbedding_embed: {
      model: "textembedding-gecko@003",
      text: $descricao
    }
  })
}

# Busca semântica: "exercícios para dor lombar"
query BuscarExerciciosSemanticamente($query: String!, $limite: Int!) {
  exercicios_descricaoEmbedding_similarity(
    compare_embed: { model: "textembedding-gecko@003", text: $query },
    limit: $limite
  ) {
    id
    nome
    descricao
    grupoMuscular
  }
}
```

#### 1.5 Full-Text Search Nativo
```graphql
# Schema com campos pesquisáveis
type Paciente @table {
  nome: String! @searchable
  email: String! @searchable
  diagnostico: String @searchable
  observacoes: String @searchable
}

# Query de busca textual
query BuscarPacientes($termo: String!) {
  pacientes(
    where: { 
      _or: [
        { nome: { _ilike: $termo }},
        { diagnostico: { _fts: $termo }}
      ]
    }
  ) {
    id
    nome
    email
    ultimaSessao
  }
}
```

#### 1.6 Transações Multi-step (Maio 2025)
```graphql
# Transferência financeira atômica entre contas
mutation TransferirEntrePlanos(
  $pacienteId: UUID!
  $planoOrigemId: UUID!
  $planoDestinoId: UUID!
  $sessoes: Int!
) @transaction {
  # 1. Deduzir do plano origem
  plano_update(
    id: $planoOrigemId,
    data: { sessoesRestantes: { decrement: $sessoes } }
  )
  # 2. Adicionar ao plano destino (usa resultado da step anterior)
  plano_update(
    id: $planoDestinoId,
    data: { sessoesRestantes: { increment: $sessoes } }
  )
  # 3. Registrar log da transferência
  transferencia_insert(data: {
    pacienteId: $pacienteId,
    origem: $planoOrigemId,
    destino: $planoDestinoId,
    quantidade: $sessoes
  })
}
```

### Plano de Implementação Data Connect

**Semana 1 — Setup Schema PostgreSQL**
```bash
# 1. Criar schema do FisioFlow em SQL/GraphQL
# Arquivo: dataconnect/schema/schema.gql

# 2. Gerar SDKs
firebase dataconnect:sdk:generate --watch

# 3. Iniciar emulador local
firebase emulators:start --only dataconnect
```

**Semana 2 — Migrar queries analíticas do Firestore**
- Relatórios financeiros (DRE, fluxo de caixa)
- Relatórios de presença e ocupação
- Análise de churn de pacientes

**Semana 3 — Ativar Vector Search + Full-text**
- Busca semântica de exercícios
- Busca de protocolos por diagnóstico
- Busca na base de conhecimento/wiki

**Semana 4 — Event Triggers**
- WhatsApp automático ao criar sessão
- Email de boas-vindas ao cadastrar paciente
- Alertas financeiros ao criar transação

**Arquivos a criar/modificar:**
```
dataconnect/
├── schema/
│   ├── schema.gql          # Tipos PostgreSQL
│   └── auth.gql            # Autorização e políticas
├── connector/
│   ├── queries.gql         # Todas as queries
│   ├── mutations.gql       # Todas as mutations
│   └── connector.yaml      # Config do conector
└── dataconnect.yaml        # Config do serviço
```

---

## 2. Firebase AI Logic — Atualizar para Gemini 2.5

### O que mudou
O projeto usa `@genkit-ai/google-genai` com Gemini 2.0 Flash. A Firebase renomeou seu SDK para **Firebase AI Logic** e lançou:

| Modelo | Status | Custo | Uso ideal |
|---|---|---|---|
| `gemini-2.5-pro` | GA (Junho 2025) | Alto | Análises complexas, relatórios executivos |
| `gemini-2.5-flash` | GA (Junho 2025) | Médio | Uso geral, AI Scribe, análise postural |
| `gemini-2.5-flash-lite` | Preview | Muito baixo | Classificação, roteamento, alto volume |
| `gemini-live-2.5-flash` | Preview | - | Conversa por voz em tempo real |

### 2.1 Atualizar Modelos no Genkit

```typescript
// genkit.config.ts — atualizar modelos
import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
});

// Modelos por caso de uso
export const MODELS = {
  // Alto raciocínio — análise executiva, relatórios complexos
  PRO: "gemini-2.5-pro",
  
  // Uso geral — AI Scribe, análise postural, chat
  FLASH: "gemini-2.5-flash",
  
  // Alto volume, baixo custo — classificação, roteamento
  FLASH_LITE: "gemini-2.5-flash-lite",
  
  // Legado
  FLASH_LEGACY: "gemini-2.0-flash",
} as const;
```

### 2.2 Thinking Models — Para Análises Clínicas Complexas

```typescript
// services/aiService.ts — análise de alta complexidade com "pensamento"
import { ai, MODELS } from "../genkit.config";

export const analisePacienteComplexa = ai.defineFlow(
  {
    name: "analisePacienteComplexa",
    inputSchema: z.object({
      historico: z.string(),
      exameFisico: z.string(),
      queixasPrincipais: z.array(z.string()),
    }),
    outputSchema: z.object({
      hipotesesDiagnosticas: z.array(z.string()),
      planoTratamento: z.string(),
      alertasRisco: z.array(z.string()),
      confiancaAnalise: z.number(),
    }),
  },
  async (input) => {
    const response = await ai.generate({
      model: MODELS.PRO,
      config: {
        // Thinking budget — deixa o modelo "pensar" mais para análises complexas
        thinkingConfig: {
          thinkingBudget: 16384, // tokens de pensamento (max 32768)
          includeThoughts: false, // não expor o "rascunho" ao usuário
        },
      },
      prompt: `Você é um fisioterapeuta especialista. Analise este caso clínico...
      
      Histórico: ${input.historico}
      Exame físico: ${input.exameFisico}
      Queixas: ${input.queixasPrincipais.join(", ")}`,
      output: { schema: z.object({ ... }) },
    });
    
    return response.output;
  }
);
```

### 2.3 Grounding com Google Search — Informações Atualizadas

```typescript
// Assistente com acesso a informações atuais de fisioterapia
export const assistenteComSearch = ai.defineFlow(
  { name: "assistenteComSearch" },
  async (pergunta: string) => {
    const response = await ai.generate({
      model: MODELS.FLASH,
      tools: [
        // Permite buscar no Google para respostas atualizadas
        { googleSearch: {} },
      ],
      prompt: `Você é um assistente de fisioterapia. 
      Use o Google Search quando precisar de informações atuais sobre:
      - Novas técnicas de reabilitação
      - Pesquisas recentes sobre diagnósticos
      - Protocolos clínicos atualizados
      
      Pergunta: ${pergunta}`,
    });
    return response.text;
  }
);
```

### 2.4 Gemini Live API — Consulta por Voz em Tempo Real

```typescript
// components/VoiceConsultation.tsx — consulta telemedicina por voz
import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel } from "firebase/ai";

export function VoiceConsultation() {
  const handleStartVoiceSession = async () => {
    const ai = getAI(firebaseApp);
    const model = ai.generativeModel({
      model: "gemini-live-2.5-flash-native-audio",
    });
    
    // Sessão de áudio bidirecional em tempo real
    const session = await model.startRealtimeSession({
      config: {
        responseModalities: ["AUDIO"],
        systemInstruction: "Você é um assistente de triagem fisioterapêutica...",
      },
    });
    
    // Conectar ao microfone do usuário
    // session.sendRealtimeInput({ audio: audioStream })
  };
  
  return <button onClick={handleStartVoiceSession}>Iniciar Consulta por Voz</button>;
}
```

### 2.5 Monitoramento de AI no Firebase Console

Adicionar rastreamento de uso dos modelos:

```typescript
// lib/firebase.ts — habilitar AI monitoring
import { initializeApp } from "firebase/app";
import { getAI } from "firebase/ai";

const app = initializeApp(firebaseConfig);

// AI Logic SDK com monitoramento automático
// (requests, latency, errors, token usage aparecem no Firebase Console)
export const firebaseAI = getAI(app);
```

**Plano de Implementação Firebase AI Logic:**
- [ ] Atualizar `gemini-2.0-flash` → `gemini-2.5-flash` em todos os flows
- [ ] Usar `gemini-2.5-pro` com thinking para análises executivas e de churn
- [ ] Usar `gemini-2.5-flash-lite` para classificações e triagem simples
- [ ] Adicionar grounding com Google Search no assistente contextual
- [ ] Implementar Gemini Live API no módulo de telemedicina
- [ ] Ativar AI Monitoring no Firebase Console

---

## 3. Genkit 1.0 — Melhorias e MCP

O projeto já usa Genkit 1.32.0. Melhorias a explorar:

### 3.1 MCP Tools — Conectar a Serviços Externos

```typescript
// Usar ferramentas MCP no assistente clínico
import { mcpClient } from "@genkit-ai/mcp";

export const assistenteClinico = ai.defineFlow(
  { name: "assistenteClinico" },
  async (context) => {
    const response = await ai.generate({
      model: MODELS.FLASH,
      tools: [
        // MCP: buscar na PubMed (literatura médica)
        mcpClient.tool("pubmed-search"),
        // MCP: calcular IMC e métricas corporais
        mcpClient.tool("body-metrics"),
        // Tool customizada: buscar prontuário do paciente
        buscarProntuario,
        // Tool customizada: agendar follow-up
        agendarFollowUp,
      ],
      prompt: context.pergunta,
    });
    return response.text;
  }
);
```

### 3.2 Multi-step Mutations com Streaming

```typescript
// Análise postural com resposta em streaming (resposta aparece progressivamente)
export const analisePosturalStreaming = ai.defineFlow(
  {
    name: "analisePosturalStreaming",
    streamSchema: z.object({ progresso: z.string() }),
  },
  async (input, { sendChunk }) => {
    sendChunk({ progresso: "Analisando alinhamento da coluna..." });
    // análise da coluna...
    
    sendChunk({ progresso: "Verificando equilíbrio de ombros..." });
    // análise de ombros...
    
    sendChunk({ progresso: "Gerando relatório..." });
    // relatório final...
    
    return relatorioCompleto;
  }
);
```

---

## 4. Firestore — Vector Search para RAG Clínico

### 4.1 Busca Semântica de Protocolos

```typescript
// services/vectorSearch.ts
import { FieldValue, VectorQuery } from "firebase/firestore";

// Armazenar protocolo com embedding
async function salvarProtocolo(protocolo: Protocolo) {
  const embedding = await gerarEmbedding(protocolo.descricao);
  
  await setDoc(doc(db, "protocolos", protocolo.id), {
    ...protocolo,
    embedding: FieldValue.vector(embedding), // vetor 768 dimensões
  });
}

// Buscar protocolos similares por diagnóstico
async function buscarProtocolosSimilares(diagnostico: string) {
  const queryEmbedding = await gerarEmbedding(diagnostico);
  
  const vectorQuery = query(
    collection(db, "protocolos"),
    // Filtrar por tipo e buscar os 5 mais similares
    where("clinicId", "==", currentClinicId),
    findNearest("embedding", queryEmbedding, {
      limit: 5,
      distanceMeasure: "COSINE",
    })
  );
  
  const results = await getDocs(vectorQuery);
  return results.docs.map(doc => doc.data() as Protocolo);
}

// Gerar embedding via Vertex AI (já disponível no projeto)
async function gerarEmbedding(texto: string): Promise<number[]> {
  const result = await ai.embed({
    embedder: "vertexai/textembedding-gecko@003",
    content: texto,
  });
  return result[0].embedding;
}
```

### 4.2 Casos de Uso de Vector Search no FisioFlow

```
1. Busca de exercícios por condição: "exercícios para hérnia de disco L4-L5"
   → Retorna exercícios semanticamente relevantes (não só palavra-chave)

2. Busca de protocolos por diagnóstico: "protocolo pós-cirúrgico LCA"
   → Encontra protocolos mesmo se terminologia for diferente

3. RAG no assistente clínico: perguntas sobre o prontuário
   → "Como foi a evolução deste paciente no último mês?"
   → Busca embeddings das evoluções, passa contexto ao Gemini

4. Busca de avaliações similares
   → "Pacientes com perfil similar a este" 
   → Vector search no histórico clínico
```

---

## 5. Firebase Extensions — Instalar sem Código

### 5.1 Run Payments with Stripe (Invertase)

**Instalar direto no console Firebase:**
```
Extensions Hub → "Run Payments with Stripe" by Invertase
Configurar:
  - STRIPE_SECRET_KEY: rk_live_xxx
  - PRODUCTS_COLLECTION: products
  - CUSTOMERS_COLLECTION: customers
```

**Como funciona — zero código backend:**
```typescript
// Frontend: criar checkout session
import { getApp } from "firebase/app";
import { getStripePayments, createCheckoutSession } from "@invertase/firestore-stripe-payments";

const payments = getStripePayments(getApp(), {
  productsCollection: "products",
  customersCollection: "customers",
});

// Iniciar pagamento — extension faz todo o resto
const session = await createCheckoutSession(payments, {
  price: "price_starter_monthly",
  success_url: window.location.origin + "/settings?payment=success",
  cancel_url: window.location.origin + "/billing",
});

window.location.assign(session.url);
```

**No Firestore, a extensão cria automaticamente:**
- `/customers/{uid}` — dados do cliente Stripe
- `/customers/{uid}/subscriptions` — assinaturas ativas
- `/customers/{uid}/payments` — histórico de pagamentos
- `/products` — produtos do Stripe sincronizados

### 5.2 Send Invoices using Stripe

```typescript
// Criar fatura automaticamente ao finalizar sessão
// Apenas adicionar um documento no Firestore — a extension faz o resto
await addDoc(collection(db, "invoices"), {
  email: paciente.email,
  items: [{
    amount: sessao.valorCobrado * 100, // em centavos
    currency: "brl",
    description: `Sessão de fisioterapia — ${format(sessao.data, "dd/MM/yyyy")}`,
  }],
  metadata: {
    clinicId: sessao.clinicId,
    sessaoId: sessao.id,
  },
});
// A extensão envia o email com a fatura personalizada automaticamente
```

### 5.3 Search with Algolia

```
Extensions Hub → "Search Firestore with Algolia"
Configurar:
  - ALGOLIA_APP_ID: xxx
  - ALGOLIA_API_KEY: xxx
  - COLLECTION_PATH: patients
  - FIELDS: nome,email,diagnostico,observacoes
```

**Uso no frontend:**
```typescript
import algoliasearch from "algoliasearch/lite";
import { InstantSearch, SearchBox, Hits } from "react-instantsearch";

const searchClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY);

function PacienteSearch() {
  return (
    <InstantSearch searchClient={searchClient} indexName="patients">
      <SearchBox placeholder="Buscar paciente..." />
      <Hits hitComponent={PacienteHit} />
    </InstantSearch>
  );
}
```

### 5.4 Stream Collections to BigQuery

```
Extensions Hub → "Stream Collections to BigQuery"
Configurar:
  - COLLECTION_PATH: appointments
  - DATASET_ID: fisioflow_analytics
  - TABLE_NAME: appointments
```

**Resultado:** Todos os dados do Firestore espelhados no BigQuery em tempo real para relatórios analíticos avançados via SQL.

---

## 6. Firebase App Hosting — Preview Channels

### Substituir firebase.json hosting por App Hosting

**Criar `apphosting.yaml`:**
```yaml
# apphosting.yaml
runConfig:
  cpu: 1
  memoryMiB: 512
  concurrency: 80
  minInstances: 0
  maxInstances: 10

env:
  - variable: VITE_FIREBASE_PROJECT_ID
    value: gen-lang-client-0712485137
  - variable: VITE_APP_ENV
    value: production

# Preview channels automáticos por branch
rollouts:
  - branches: [main]
    target: live
  - branches: [develop, "feat/*"]
    target: preview
```

**Benefícios:**
- URL de preview por Pull Request automática
- Deploy com `firebase deploy` sem GitHub obrigatório
- Emulador auto-configurado em desenvolvimento
- SSR suporte nativo (se migrar para framework SSR)

---

## 7. TypeScript 5.9 — `import defer` para Performance

### O que é e por que importa

`import defer` adia a **execução** do módulo até que você acesse alguma propriedade. Para o FisioFlow com 65+ módulos lazy-loaded, isso melhora o tempo de startup.

```typescript
// ANTES (TypeScript 5.8 / atual):
import { PosturalAnalysis } from "./components/PosturalAnalysis"; // executa imediatamente
import { AIAssistant } from "./components/AiAssistant";         // mesmo que não use agora

// DEPOIS (TypeScript 5.9):
import defer * as PosturalAnalysisModule from "./components/PosturalAnalysis";
import defer * as AIAssistantModule from "./components/AiAssistant";

// Módulo só é executado quando você acessa uma propriedade
function openPosturalAnalysis() {
  const { PosturalAnalysis } = PosturalAnalysisModule; // executa aqui
  return <PosturalAnalysis />;
}
```

**Atualizar `package.json`:**
```json
{
  "devDependencies": {
    "typescript": "^5.9.0"
  }
}
```

**Atualizar `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "module": "node20",  // novo: estável para Node.js 20
    "moduleResolution": "bundler"
  }
}
```

---

## 8. Tailwind CSS v4 — Já em Uso, Explorar Novidades

O projeto já usa **v4.2.2** — mas provavelmente não aproveita todas as novidades:

### 8.1 Container Queries (Sem Plugin!)

```html
<!-- ANTES: breakpoints globais (viewport) -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  <PacienteCard />
</div>

<!-- DEPOIS: container queries (tamanho do container pai) -->
<div class="@container">
  <!-- Muda baseado no tamanho do container, não da tela -->
  <!-- No sidebar: 1 coluna. No main content: 3 colunas. Mesmo componente! -->
  <div class="grid grid-cols-1 @md:grid-cols-2 @lg:grid-cols-3">
    <PacienteCard />
  </div>
</div>
```

**Usar em:** WeeklyCalendar, PatientsList, DashboardWidgets, FinancialCharts

### 8.2 CSS-First Configuration com `@theme`

```css
/* globals.css — configurar design system em CSS puro */
@import "tailwindcss";

@theme {
  /* Cores primárias do FisioFlow */
  --color-fisio-primary: oklch(55% 0.2 250);      /* azul fisio */
  --color-fisio-secondary: oklch(65% 0.15 160);   /* verde saúde */
  --color-fisio-danger: oklch(55% 0.22 25);        /* vermelho alerta */
  --color-fisio-success: oklch(60% 0.18 145);      /* verde sucesso */
  
  /* Tipografia */
  --font-heading: "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  
  /* Espaçamentos específicos do layout */
  --spacing-sidebar: 16rem;
  --spacing-header: 4rem;
  
  /* Animações */
  --animate-slide-in: slideIn 0.2s ease-out;
  --animate-fade-up: fadeUp 0.3s ease-out;
}

/* Variáveis acessíveis no JS também! */
/* const primary = getComputedStyle(root).getPropertyValue('--color-fisio-primary') */
```

### 8.3 Cores OKLCH (P3 Wide Gamut)

```css
/* Cores mais vibrantes em displays modernos (iPhone, MacBook) */
@theme {
  /* ANTES (HSL - limitado ao sRGB) */
  --color-old-blue: hsl(210, 100%, 50%);
  
  /* DEPOIS (OKLCH - acessa P3, mais vívido) */
  --color-fisio-blue: oklch(62% 0.18 250);     /* ~30% mais vívido no iPhone */
  --color-fisio-green: oklch(66% 0.17 155);
  --color-fisio-orange: oklch(68% 0.16 50);
}
```

### 8.4 `@starting-style` — Animações de Entrada/Saída sem JS

```css
/* Animação de entrada de modais sem framer-motion ou CSS adicional */
.modal {
  transition: opacity 0.2s, transform 0.2s;
  opacity: 1;
  transform: translateY(0);
  
  /* Estado inicial (quando inserido no DOM) */
  @starting-style {
    opacity: 0;
    transform: translateY(8px);
  }
}

/* No Tailwind v4 via classe: */
```
```html
<div class="transition-all starting:opacity-0 starting:translate-y-2">
  Modal content
</div>
```

### 8.5 `not-*` Variant

```html
<!-- Estilo aplicado apenas quando NÃO está em foco -->
<input class="border-gray-300 not-focus:border-gray-200 not-focus:bg-gray-50">

<!-- Card que muda apenas quando NÃO está hover -->
<div class="not-hover:opacity-80 transition-opacity">
  <PacienteCard />
</div>
```

### 8.6 3D Transforms (novidade v4)

```html
<!-- Flip card para prontuário do paciente -->
<div class="group perspective-1000">
  <div class="transition-transform duration-500 transform-3d group-hover:rotate-y-180">
    <!-- Frente -->
    <div class="backface-hidden">
      <ResumoCard />
    </div>
    <!-- Verso -->
    <div class="backface-hidden rotate-y-180">
      <DetalhesCard />
    </div>
  </div>
</div>
```

---

## Plano de Implementação Consolidado

### Prioridade 1 — Alto impacto, baixo esforço (2–3 semanas)

| Tarefa | Esforço | Impacto |
|---|---|---|
| Atualizar Gemini 2.0 → 2.5 Flash em todos os flows | 2h | Alto — melhor qualidade AI |
| Usar Gemini 2.5 Pro com thinking em análises complexas | 4h | Alto — análises mais precisas |
| Instalar extensão Stripe Payments (sem código!) | 2h | Alto — monetização imediata |
| Instalar extensão Stripe Invoices (sem código!) | 1h | Alto — faturamento automático |
| Ativar container queries no `WeeklyCalendar` e `PatientsList` | 3h | Médio — responsividade melhor |
| Migrar cores para OKLCH no `globals.css` | 2h | Baixo — UI mais vívida |
| Adicionar grounding Google Search no assistente | 3h | Alto — respostas atualizadas |

### Prioridade 2 — Alto impacto, médio esforço (4–6 semanas)

| Tarefa | Esforço | Impacto |
|---|---|---|
| Ativar Firebase Data Connect — schema + queries analíticas | 2 semanas | Alto — relatórios SQL complexos |
| Implementar Vector Search no Firestore — RAG clínico | 1 semana | Alto — busca semântica |
| Configurar Event Triggers no Data Connect | 3 dias | Alto — automações sem código |
| Implementar busca full-text com Algolia Extension | 1 dia | Médio — busca de pacientes |
| Configurar BigQuery streaming para analytics | 1 dia | Médio — dashboards avançados |

### Prioridade 3 — Médio impacto, maior esforço (6–10 semanas)

| Tarefa | Esforço | Impacto |
|---|---|---|
| Data Connect — migrar todos os módulos financeiros | 3 semanas | Alto — queries complexas |
| Gemini Live API — voz em telemedicina | 2 semanas | Alto — diferencial de produto |
| Vector Search — busca semântica em exercícios, protocolos, wiki | 2 semanas | Médio — UX melhorada |
| TypeScript 5.9 — `import defer` nas rotas pesadas | 1 semana | Baixo — startup 10-20% mais rápido |
| Firebase App Hosting — preview channels | 3 dias | Médio — workflow de dev melhorado |

---

## Resultado Esperado

```
Stack FisioFlow Remix — Após implementação completa:

Backend:
  Firebase Cloud Firestore (real-time)
  Firebase Data Connect / Cloud SQL PostgreSQL (analytics + relatórios complexos)
  Firebase Cloud Functions v2 (Node.js 22)
  
AI:
  Genkit 1.x + Gemini 2.5 Flash (uso geral)
  Gemini 2.5 Pro + Thinking (análises complexas)
  Gemini 2.5 Flash-Lite (triagem, alto volume)
  Gemini Live API (voz em tempo real)
  Grounding com Google Search (informações atuais)
  Firebase AI Logic (SDK oficial)
  Firestore Vector Search (RAG clínico)
  Data Connect Vector Search (busca semântica)

Pagamentos:
  Stripe via Firebase Extension (zero código backend)
  Faturas automáticas via Extension

Search:
  Algolia via Firebase Extension (full-text)
  Firestore Vector Search (semântico)
  Data Connect Full-text Search (SQL nativo)

Frontend:
  React 19 + Vite 8 + TypeScript 5.9
  Tailwind v4.2 (container queries, OKLCH, 3D transforms)
  Firebase Data Connect SDK (hooks TanStack Query auto-gerados)
  
DevOps:
  Firebase App Hosting (preview channels)
  BigQuery streaming (analytics em tempo real)
```

---

## Arquivos a Criar/Modificar

```
FisioFlow-Remix/
├── dataconnect/
│   ├── dataconnect.yaml          # Configuração do serviço (atualizar)
│   ├── schema/
│   │   ├── schema.gql            # CRIAR — schema PostgreSQL completo
│   │   └── auth.gql              # CRIAR — políticas de acesso
│   └── connector/
│       ├── connector.yaml        # CRIAR — config do conector React
│       ├── queries.gql           # CRIAR — todas as queries
│       └── mutations.gql         # CRIAR — todas as mutations
│
├── genkit.config.ts              # MODIFICAR — modelos 2.5, grounding
├── services/aiService.ts         # MODIFICAR — thinking, flash-lite, live
├── services/vectorSearch.ts      # CRIAR — Firestore KNN search
├── lib/firebase.ts               # MODIFICAR — habilitar Firebase AI Logic
├── globals.css                   # MODIFICAR — @theme OKLCH, container
├── apphosting.yaml               # CRIAR — App Hosting config
└── package.json                  # MODIFICAR — typescript 5.9, extensions
```
