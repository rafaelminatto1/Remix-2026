# Plano de Implementação do Roadmap - FisioFlow 2026

Com base nas análises mais recentes do mercado de Fisioterapia e Tecnologia (HealthTech 2026), este plano de implementação prioriza recursos de IA, engajamento do paciente (gamificação) e análises preditivas para maximizar o ROI da clínica e melhorar os desfechos clínicos.

## Sequência Correta de Implementação

### 1. Fundação de Dados e Estabilização Core (Meses 1-2)
Antes de adicionar camadas complexas de IA, a base de dados precisa estar sólida.
*   **Ação:** Implementar CRUDs faltantes no Módulo Financeiro e Configurações de Usuários.
*   **Ação:** Refatorar tipagens (`types.ts`) para padronizar as datas em formato ISO String no frontend, isolando as conversões de Timestamp (Firestore) nas camadas de serviço/repositório.
*   **Ação:** Padronização da criação de Relatórios com exportação via `jspdf` e `xlsx` para garantir a diretoria visibilidade instantânea.

### 2. Automação e Redução de Atrito Operacional (Meses 3-4)
Foco em automatizar tarefas que consomem o tempo dos fisioterapeutas e da recepção.
*   **Ação (AI Scribe):** Implementar funcionalidade "AI Scribe" nativa na Avaliação (Evolution). A IA ouvirá (via Web Speech API/Genkit) a consulta e preencherá automaticamente o padrão SOAP, economizando até 70% do tempo de documentação.
*   **Ação (Smart Scheduling):** Implementar automação de Lista de Espera integrada à agenda e Telemedicina. Notificações multicanal para reduzir No-shows (Integração WhatsApp/SMS mais avançada).

### 3. Engajamento do Paciente e Retenção (Meses 5-6)
Aplicar o conceito de "Digital-First" para transformar pacientes passivos em participantes ativos.
*   **Ação (App do Paciente & Gamificação):** Finalizar o módulo `app/patient-app/` integrando elementos de gamificação (`app/gamification`). Criar "Missões" para o cumprimento de exercícios em casa (Home Exercise Programs - HEP).
*   **Ação (Vídeo e Biomecânica):** Lançar a Análise Postural via `MediaPipe` como recurso para uso remoto. O paciente pode gravar um vídeo em casa, e o FisioFlow pontua a execução do movimento, gerando "streaks" e medalhas virtuais.

### 4. Análise Preditiva e Inteligência de Negócios (Meses 7-8)
Transformar a clínica de reativa para proativa.
*   **Ação (Patient Risk Radar):** Expandir a funcionalidade atual do `PatientRiskRadar.tsx`. Utilizar dados agregados para prever quais pacientes têm maior probabilidade de não aderir ao tratamento (baseado em clima, tipo de agendamento, interações no app).
*   **Ação (Previsão de Estoque e Demanda):** Implementar Machine Learning preditivo no Módulo de Estoque e CRM. O sistema preverá, por exemplo, aumentos de lesões esportivas em certas épocas do ano, ajustando escalas e pedindo suprimentos (Kinesio tape, etc) antecipadamente.

## Tecnologias e Dependências
*   **IA e Modelos:** Continuar apostando alto no `@genkit-ai` com os modelos `gemini-1.5-pro` e `gemini-1.5-flash` para transcrição (Scribe) e previsões analíticas rápidas.
*   **Exportação:** Adotar oficialmente `jspdf` (com `jspdf-autotable`) para PDFs e `xlsx` para planilhas.
*   **Arquitetura Híbrida:** Manter o desenvolvimento super-rápido com Vite + Rolldown, garantindo que as regras de negócios de Backend residam de forma segura no Firebase Cloud Functions + Firebase Data Connect (Postgres).

## Próximos Passos Imediatos
1. Resolver últimos warnings de TypeScript.
2. Iniciar a componentização do `AI Scribe` na tela de Prontuários (SOAP).
3. Criar os Modais CRUD para Financeiro (Contas a Pagar/Receber).
