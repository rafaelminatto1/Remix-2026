# Plano de Execução - Próximos Passos FisioFlow

Este plano detalha a execução das melhorias prioritárias no FisioFlow: Finalização do CRUD Financeiro, Ativação (UX) da Automação de WhatsApp e Implementação de Exportação Unificada.

## 1. Módulo Financeiro: CRUD e Exportação
**Objetivo:** Completar as operações básicas de gestão financeira e permitir a saída de dados.

- [x] **Implementar Exclusão:** Adicionar `handleDelete` em `FinancialManagement.tsx` utilizando a Server Action `deleteTransactionAction`.
- [x] **Exportação PDF:** Implementar o uso de `jspdf` e `jspdf-autotable` para gerar relatórios de fluxo de caixa.
- [x] **Exportação Excel:** Implementar o uso de `xlsx` para exportar a tabela de transações.
- [x] **Filtros por Período:** Adicionar lógica básica de filtro de data no frontend para as transações exibidas.

## 2. Automação de WhatsApp (UX e Ativação)
**Objetivo:** Facilitar para o usuário a configuração da Meta Cloud API e garantir que as confirmações funcionem.

- [x] **Guia de Configuração:** Adicionar um componente de ajuda/configuração que explique como obter o `Phone Number ID` e o `Access Token`.
- [x] **Verificação de Status:** Atualizar o `SystemMonitor` para refletir se as chaves necessárias estão presentes (via variável de ambiente ou configuração no Firestore).

## 3. Exportação Unificada (Padronização)
**Objetivo:** Garantir que todos os módulos core tenham botões de exportação funcionais e consistentes.

- [x] **Lista de Espera:** Adicionar botão de exportação (PDF/Excel) em `app/waitlist`.
- [x] **Estoque:** Adicionar botão de exportação (PDF/Excel) em `app/stock`.
- [x] **Padronização:** Garantir que o estilo dos botões e o formato dos arquivos exportados sejam idênticos em todo o sistema.

## 4. Atualização de Roadmap
- [x] Marcar como concluídas as tarefas finalizadas no `ROADMAP.md` e no plano de 2026.

---
*Assinado: Gemini CLI Agent*
