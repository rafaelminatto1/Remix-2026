# FisioFlow - Arquitetura e Fluxogramas

O FisioFlow utiliza uma arquitetura moderna e híbrida, otimizada para o ecossistema Firebase e enriquecida com Inteligência Artificial (Vertex AI + Genkit).

## 1. Visão Geral da Arquitetura do Sistema

```mermaid
graph TB
    subgraph "Frontend Client (Vite + React 19)"
        UI[Componentes de UI / Tailwind]
        App[Next.js App Router Structure]
        AI_UI[AiAssistant / RiskRadar]
        MediaPipe[Webcam / Análise Postural]
    end

    subgraph "Camada de Dados & Backend (Firebase)"
        Hosting[Firebase Hosting]
        DC[(Data Connect - Postgres)]
        FS[(Firestore - NoSQL)]
        Func[Cloud Functions]
        Auth[Firebase Auth]
    end

    subgraph "Inteligência Artificial (Google Cloud)"
        Genkit[Genkit AI Framework]
        Vertex[Vertex AI - Gemini Models]
    end

    UI <--> App
    App <--> Auth
    App <--> DC
    App <--> FS
    MediaPipe --> Func
    AI_UI <--> Func
    Func <--> Genkit
    Genkit <--> Vertex
```

## 2. Fluxo do AI Scribe (Geração de Prontuário SOAP)

```mermaid
sequenceDiagram
    participant Fisio as Fisioterapeuta
    participant Mic as Microfone/Navegador
    participant App as FisioFlow App
    participant Func as Cloud Functions
    participant Gemini as Vertex AI (Gemini)
    participant DB as Firestore/Postgres

    Fisio->>App: Inicia Consulta e clica "Gravar Sessão"
    App->>Mic: Captura de Áudio (Speech-to-Text API)
    Mic-->>App: Texto Transcrito Bruto
    Fisio->>App: Finaliza Consulta
    App->>Func: Envia Transcrição para Processamento SOAP
    Func->>Gemini: Prompt: "Converta isso em notas SOAP padrão..."
    Gemini-->>Func: JSON Estruturado (S, O, A, P)
    Func-->>App: Retorna Dados Formatados
    App->>Fisio: Mostra Preview Editável
    Fisio->>App: Revisa e Aprova
    App->>DB: Salva Prontuário Final
```

## 3. Fluxo de Engajamento e Risco (Predictive Analytics)

```mermaid
graph TD
    A[Dados do Paciente: Frequência, Dor, App Usage] --> B(Módulo de Analytics Avançado)
    C[Dados Históricos da Clínica] --> B
    B --> D{Patient Risk Radar}
    D -- Alto Risco de Abandono --> E[Alerta Vermelho para Recepção]
    E --> F[Automação WhatsApp: IA gera msg empática]
    D -- Baixo Risco / Bom Progresso --> G[Módulo de Gamificação]
    G --> H[Recompensa/Streak no App do Paciente]
```

## 4. Padrões de Código e Componentização

O desenvolvimento deve seguir as seguintes diretrizes para garantir compatibilidade com as tecnologias mais recentes utilizadas:

1. **Server vs Client Components:** Dada a estrutura inspirada no Next.js App Router renderizada via Vite, deve-se explicitar o uso de `useState` e `useEffect` em componentes que precisam de interatividade.
2. **Tipagem Estrita:** Tipos centralizados em `types.ts`. Datas trafegam via `string (ISO)` no lado cliente.
3. **Data Fetching:** Uso de Data Connect para operações relacionais densas (Módulo Financeiro e Agendas complexas) e Firestore para dados fracamente estruturados e em tempo real (Chat, Avaliações, Mensagens de IA).
