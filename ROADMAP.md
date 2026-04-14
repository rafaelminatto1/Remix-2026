# Roadmap de Desenvolvimento - FisioFlow Dashboard

Este documento detalha o plano de ação para a implementação das funcionalidades faltantes no sistema FisioFlow, com foco em operações CRUD, filtros avançados e exportação de dados (PDF/Excel). O roadmap está dividido em fases baseadas na prioridade de impacto para a gestão e operação da clínica.

---

## 🔴 Fase 1: Prioridade Alta - Gestão Financeira e Relatórios
*Foco: Garantir a saúde financeira da clínica e a visibilidade dos dados para a diretoria.*

### 1.1 Módulo Financeiro (`app/financial/*`)
- [ ] **CRUD Contas a Pagar/Receber:** Criar modal de nova conta, funcionalidade de dar baixa (pagar/receber), edição de valores e exclusão.
- [ ] **CRUD Faturamento:** Emissão de nova nota fiscal/recibo, cancelamento e edição de faturas.
- [ ] **Filtros Avançados:** Adicionar seletores de período customizado (ex: "Últimos 30 dias", "Mês Passado") e filtros por categoria de despesa/receita.
- [ ] **Exportação:** Implementar botões de "Exportar para PDF" e "Exportar para Excel/CSV" no Fluxo de Caixa, Contas e Faturamento.

### 1.2 Relatórios (`app/reports/*`)
- [ ] **Filtros Globais:** Implementar filtros de data, seleção de unidade e profissional em todos os relatórios (Desempenho, Atendimentos, Aniversariantes, etc.).
- [ ] **Exportação:** Adicionar botões consolidados de exportação (PDF/Excel) para apresentação em reuniões de diretoria.

---

## 🟠 Fase 2: Prioridade Alta - Operação Core da Clínica
*Foco: Facilitar o dia a dia da recepção e dos profissionais de saúde.*

### 2.1 Agenda e Pacientes (`app/agenda`, `app/patients`)
- [ ] **Filtros Pacientes:** Adicionar filtros por Status (Ativo/Inativo), Convênio/Particular e Data de Cadastro.
- [ ] **Filtros Agenda:** Adicionar filtros por Profissional, Status do Agendamento (Confirmado, Pendente, Cancelado) e Tipo de Serviço.
- [ ] **Exportação Agenda:** Criar botão "Imprimir Agenda do Dia / PDF" para backup offline.

### 2.2 Telemedicina (`app/telemedicine`)
- [ ] **CRUD Telemedicina:** Agendar nova sessão, gerar link dinâmico de vídeo, editar horário e excluir agendamento.

### 2.3 Lista de Espera (`app/waitlist`)
- [ ] **Exportação:** Implementar exportação da lista de pacientes aguardando vaga para PDF/Excel.

---

## 🟡 Fase 3: Prioridade Média - CRM, Estoque e Avaliações Clínicas
*Foco: Melhorar a captação de clientes, controle de insumos e acompanhamento clínico.*

### 3.1 CRM e Vendas (`app/crm`)
- [ ] **Filtros CRM:** Adicionar filtro por temperatura do lead (Quente, Frio), origem da campanha e data de entrada.

### 3.2 Estoque (`app/stock`)
- [ ] **Filtros Estoque:** Criar filtro por categoria de produto e um toggle rápido para "Mostrar apenas estoque baixo".
- [ ] **Exportação Estoque:** Adicionar botão para exportar o inventário atual (PDF/Excel) para contagem física.

### 3.3 Avaliações e Treinos (`app/analysis/postural`, `app/workouts`)
- [ ] **CRUD Avaliação Postural:** Salvar o laudo gerado pela IA no histórico do paciente, permitir edição de observações manuais e exclusão de avaliações antigas.
- [ ] **CRUD Treinos (Monitor Remoto):** Criar interface para prescrever um novo treino, editar séries/repetições e excluir prescrições.

---

## 🟢 Fase 4: Prioridade Baixa - Engajamento e Configurações
*Foco: Funcionalidades de valor agregado e administração do sistema.*

### 4.1 Comunicações e WhatsApp (`app/communications`, `app/crm/whatsapp`)
- [ ] **CRUD Comunicações:** Criar novas campanhas de e-mail/SMS, criar templates de mensagens de WhatsApp, editar e excluir.

### 4.2 Gamificação (`app/gamification`)
- [ ] **CRUD Gamificação:** Criar novas regras de pontuação, cadastrar recompensas, editar e excluir.

### 4.3 Segurança e Usuários (`app/security`)
- [ ] **CRUD Usuários:** Desenvolver painel para convidar novo membro da equipe, editar permissões (roles) e inativar usuários.

---

## 🛠️ Ferramentas e Bibliotecas Recomendadas
Para a execução deste roadmap, sugere-se a utilização das seguintes bibliotecas (já compatíveis com o ecossistema Next.js/React do projeto):
- **Exportação PDF:** `jspdf` e `jspdf-autotable` ou `@react-pdf/renderer`.
- **Exportação Excel:** `xlsx` (SheetJS) ou `exceljs`.
- **Filtros e Tabelas:** Utilizar a própria gestão de estado do React (`useState`, `useMemo`) ou bibliotecas como `@tanstack/react-table` para tabelas complexas.
- **Formulários (CRUD):** Manter o uso de `react-hook-form` com `zod` para validação.
