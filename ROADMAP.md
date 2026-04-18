# Roadmap de Desenvolvimento - FisioFlow Dashboard

Este documento detalha o plano de ação para a implementação das funcionalidades do sistema FisioFlow. O status foi atualizado após a sprint de Abril de 2026, com foco em Inteligência Artificial, Gestão Financeira e Engajamento.

---

## 🏆 Conquistas de Inovação (Gemas de IA & UX)
Funcionalidades disruptivas implementadas e operacionais:
- [x] **AI Scribe (SOAP Inteligente):** Transcrição de voz em tempo real com estruturação clínica automática via Gemini 1.5 Pro.
- [x] **Laudo Postural IA:** Geração automática de laudos biomecânicos a partir de pontos do MediaPipe, com análise de riscos e sugestão de conduta.
- [x] **Gamificação do Paciente:** Interface estilo RPG no App do Paciente, com sistema de Streaks (fogo), níveis, pontos e medalhas de conquista.
- [x] **Global Insights Filter:** Barra de filtros globais que unifica a visão de múltiplas unidades e períodos em todo o dashboard.

---

## 🔴 Fase 1: Gestão Financeira e Relatórios
*Status: 85% Concluído*

### 1.1 Módulo Financeiro (`app/financial/*`)
- [x] **CRUD Contas a Pagar/Receber:** Modal de nova conta, baixa de pagamentos, edição e exclusão (Server Actions).
- [ ] **CRUD Faturamento:** Emissão de nota fiscal/recibo e cancelamento de faturas.
- [x] **Filtros Avançados:** Seletores de período customizado e categorias inteligentes.
- [x] **Exportação:** Botões de PDF e Excel/XLS operacionais em todo o módulo financeiro.

### 1.2 Relatórios (`app/reports/*`)
- [x] **Filtros Globais:** Implementados filtros de data e unidade no Relatório Executivo.
- [ ] **Exportação Consolidada:** Adicionar botões para exportar o painel gerencial completo em um único arquivo.

---

## 🟠 Fase 2: Operação Core da Clínica
*Status: 70% Concluído*

### 2.1 Agenda e Pacientes (`app/agenda`, `app/patients`)
- [ ] **Filtros Pacientes:** Adicionar filtros por Status (Ativo/Inativo) e Convênio.
- [ ] **Exportação Agenda:** Criar botão "Imprimir Agenda do Dia" para recepção.
- [x] **WhatsApp Integration (UX):** Guia de configuração e ativação da Meta Cloud API via System Monitor.

### 2.2 Telemedicina (`app/telemedicine`)
- [ ] **CRUD Telemedicina:** Automação total de links de vídeo e agendamento virtual.

### 2.3 Lista de Espera (`app/waitlist`)
- [x] **Exportação:** Implementada exportação PDF/Excel da lista de interessados.

---

## 🟡 Fase 3: CRM, Estoque e Avaliações Clínicas
*Status: 90% Concluído*

### 3.1 CRM e Vendas (`app/crm`)
- [ ] **Filtros CRM:** Filtro por temperatura do lead e origem da campanha.

### 3.2 Estoque (`app/stock`)
- [x] **Exportação Estoque:** Botão para inventário físico (PDF/Excel) implementado.
- [ ] **Aviso de Ruptura:** Notificações automáticas de "Estoque Baixo".

### 3.3 Avaliações e Treinos (`app/analysis/postural`, `app/workouts`)
- [x] **Laudo IA no Prontuário:** Integração do laudo postural diretamente nas notas do paciente.
- [ ] **Editor de Treinos:** Interface para prescrição dinâmica de séries/repetições.

---

## 🟢 Fase 4: Segurança e Configurações
*Status: 100% Concluído*

### 4.1 Segurança e Usuários (`app/security`)
- [x] **Gestão de Equipe:** Interface completa para listar, convidar e remover membros da equipe.
- [x] **Níveis de Acesso:** Visualização de cargos (Admin, Fisio, Recepção) e auditoria de logs LGPD.

---

## 🛠️ Tecnologias de Elite Utilizadas
- **IA Generativa:** Google Gemini 1.5 Pro via Firebase Genkit.
- **Visão Computacional:** MediaPipe Pose Landmark Detection.
- **Backend:** Firebase Cloud Functions v2 & Firestore.
- **Frontend:** Next.js 15 (App Router), React 19 (Server Actions & useOptimistic).
- **Relatórios:** `jspdf`, `xlsx`, `recharts`.
