<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# FisioFlow Dashboard - AI Studio App

O FisioFlow é um sistema de gestão de clínicas de fisioterapia focado em **Alta Performance Clínica** e **Inteligência Artificial**, construído para operar de forma fluida com o ecossistema **Firebase** e **Google Cloud**.

## 🚀 Tecnologias Principais

*   **Framework:** Vite 8.0.8 (Rolldown) + React 19.2.0
*   **UI Library:** React 19.2.0 (React Compiler)
*   **AI Engine:** Cloud Functions + Gemini/Genkit
*   **Database:** Cloud Firestore; Firebase Data Connect preparado em `dataconnect/`
*   **Authentication:** Firebase Auth
*   **Backend Functions:** Cloud Functions for Firebase (Node.js/TypeScript)
*   **Hosting:** Firebase Hosting

## 📦 Estrutura do Projeto

*   `app/`: Telas React carregadas pelo roteador Vite em `App.tsx` (Agenda, Anamnese, Avaliações, etc.)
*   `components/`: Componentes React compartilhados e motores clínicos.
*   `functions/`: Código do backend serverless (Cloud Functions).
*   `dataconnect/`: Esquemas do Firebase Data Connect.
*   `2026/`: Documentação técnica (Requisitos, UML, OpenAPI).
*   `src/generated/dataconnect/`: destino esperado do código gerado para consultas tipadas.

## 🛠️ Execução Local

### Pré-requisitos
*   Node.js 22+
*   Firebase CLI (`npm i -g firebase-tools`)
*   Google Cloud SDK (opcional para Vertex AI)

### Passos
1.  **Instale as dependências:**
    ```bash
    npm install
    ```
2.  **Configuração de Ambiente:**
    *   Crie um arquivo `.env.local` na raiz.
    *   Configure as variáveis públicas do Firebase e App Check conforme `.env.example`.
    *   Configure `GEMINI_API_KEY`, `WHATSAPP_ACCESS_TOKEN` e `WHATSAPP_PHONE_NUMBER_ID` como Firebase Functions Secrets.
    *   Adicione as credenciais do seu projeto Firebase.
3.  **Inicie o Ambiente de Desenvolvimento:**
    ```bash
    npm run dev
    ```
4.  **Emuladores Firebase (Opcional):**
    ```bash
    firebase emulators:start
    ```

## 📄 Documentação Relevante

*   [AGENTS.md](./AGENTS.md): Guia para Agentes de IA e AX (Agent Experience).
*   [ROADMAP.md](./ROADMAP.md): Plano de desenvolvimento e funcionalidades futuras.
*   [ROADMAP_COMPLETION_REPORT.md](./ROADMAP_COMPLETION_REPORT.md): Relatório de progresso das funcionalidades.

## 🔗 Links Úteis
*   **AI Studio:** [Acessar o App](https://ai.studio/apps/2ac1190b-2653-44cb-8867-c33ce786fa7e)
*   **Firebase Console:** [Acessar Projeto](https://console.firebase.google.com/)

---
*FisioFlow - Elevando o nível da fisioterapia com tecnologia de ponta.*
