# FisioFlow - AI Agent Guide (AX)

Este documento fornece orientações para Agentes de IA que interagem com o ecossistema FisioFlow. Ele detalha a arquitetura, as convenções de código e o domínio clínico da aplicação baseada em Firebase.

## 🚀 Visão Geral do Projeto
O FisioFlow é um sistema de gestão de clínicas de fisioterapia focado em **Alta Performance Clínica** e **Inteligência Artificial**.
*   **Tech Stack (Abril 2026):** Vite 8.0.8 (Rolldown), React 19.2.0 (Compiler 1.0), Firebase Web SDK 12.12.0, Genkit AI 1.32.0.
*   **Backend & Infraestrutura:** 
    *   **Firebase:** Plataforma principal para Auth, Hosting e Functions.
    *   **Firestore:** Banco de dados NoSQL para documentos de pacientes e avaliações.
    *   **Firebase Auth:** Gestão de identidade e autenticação de profissionais.
    *   **Google Cloud (GCloud):** Utilizado para Vertex AI e infraestrutura avançada de IA.
    *   **Firebase Data Connect:** Integrado para consultas de dados tipadas (GraphQL).

## 📂 Estrutura de Domínio para Agentes

### 1. Gestão Clínica (Core - Firestore)
*   `app/anamnese/`: Fluxo de triagem inicial. Armazena documentos na coleção `anamneses`.
*   `app/assessments/`: Avaliações físicas. Utiliza o `components/AssessmentEngine.tsx`. Dados salvos na subcoleção `assessments` dentro do documento do paciente.
*   `app/patient-record/`: Prontuário eletrônico unificado. Agrega dados do Firestore e do adaptador clínico em `services/clinicalData.ts` até o SDK do Firebase Data Connect ser gerado.

### 2. Inteligência Artificial (Genkit & Gemini/Vertex)
*   `app/ai-plans/`: Geração de planos de tratamento via Vertex AI.
*   `components/AiTreatmentPlanner.tsx`: Interface para orquestração de prompts via Genkit.
*   **Regra de Ouro:** Sugestões de IA no Firestore devem ter `is_ai_generated: true` e `confirmed_by_pro: false` por padrão.

### 3. Funções de Backend
*   `functions/src/`: Firebase Cloud Functions para processamento pesado e triggers do Firestore (ex: geração de relatórios PDF em background).

## 🛠 Instruções de Desenvolvimento para Agentes

### Convenções de UI & Firebase
*   **Hooks:** Use `useAuth` de `hooks/useAuth.tsx` para sessão e perfil clínico.
*   **Consultas:** Prefira Firestore para fluxos existentes. Use `Firebase Data Connect` apenas após executar `npm run dataconnect:generate` e validar o SDK gerado.
*   **React 19:** Não utilize `forwardRef`. Passe `ref` como prop normal.
*   **Ícones:** Use exclusivamente `lucide-react`.

### Performance (Vite 8 & Rolldown)
*   O build é gerenciado pelo Vite 8 com Rolldown. Mantenha as configurações de `codeSplitting` em `vite.config.ts` para otimizar o carregamento dos módulos do Firebase.

## 🧪 Estratégia de Validação
*   As regras de segurança estão em `firestore.rules` e `storage.rules`. Agentes devem garantir que qualquer nova funcionalidade de dados respeite essas regras.

## 🚩 Pontos de Extensão
Para adicionar um novo recurso de IA:
1. Defina o schema em `dataconnect/schema/schema.gql`.
2. Implemente o fluxo no Genkit em `genkit.config.ts`.
3. Crie a interface em `app/`.

---
*Ultima atualização: 15 de Abril de 2026*
