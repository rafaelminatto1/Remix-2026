<!--
  SYNC IMPACT REPORT
  Version change: 0.0.0 (template) → 1.0.0 (initial ratification)
  Added sections: Core Principles (I–VII), Stack & Technology, Quality Gates, Governance
  Modified principles: n/a (first version)
  Removed sections: all placeholder tokens replaced
  Templates updated:
    ✅ .specify/memory/constitution.md — this file
    ⚠  .specify/templates/plan-template.md — Constitution Check section should reference these principles
    ⚠  .specify/templates/spec-template.md — add LGPD compliance requirement to scope section
    ⚠  .specify/templates/tasks-template.md — add observability + audit task types
  Deferred TODOs: none
-->

# FisioFlow Constitution

## Core Principles

### I. TypeScript Strict — Sem `any` Implícito

Todo código DEVE compilar com `strict: true` no `tsconfig.json`.
O uso de `any` explícito é permitido somente em mocks de teste e adaptadores de terceiros com justificativa em comentário.
Variáveis sem tipo inferível DEVEM ser anotadas explicitamente.
`noImplicitReturns` e `noFallthroughCasesInSwitch` estão ativados — todo caminho de código DEVE retornar.

**Rationale**: Dados clínicos e financeiros exigem type-safety máxima. Erros de tipo em tempo de compilação são infinitamente mais baratos que bugs em produção com dados de pacientes.

### II. Firebase-First — Backend sem servidor próprio

Todo acesso a dados DEVE passar pelo Firebase SDK (Firestore, Auth, Storage, Functions, Data Connect).
Não é permitido criar servidores Express, Hono ou similares dentro deste projeto.
Cloud Functions v2 (Node.js) são o único padrão de backend serverless permitido.
Firebase Data Connect (PostgreSQL) é o destino para dados analíticos e AI — Firestore para dados operacionais em tempo real.

**Rationale**: O projeto é 100% Firebase/GCP. Misturar provedores de cloud cria complexidade operacional desnecessária e aumenta custos.

### III. AI com Genkit + Gemini 2.5 — Nada de chamadas diretas à API

Toda integração com modelos de linguagem DEVE usar `genkit` com `@genkit-ai/google-genai`.
O modelo padrão é `gemini25Flash` (uso geral). `gemini25Pro` com `THINKING_CONFIG.DEEP` é reservado para análises complexas (churn, executivo).
Chamadas diretas à API REST do Gemini são proibidas — usar sempre os flows tipados do Genkit.
Todo flow de AI DEVE ter um schema de entrada/saída Zod definido.

**Rationale**: Genkit fornece observabilidade, retry, streaming e type-safety sobre os modelos. Chamadas diretas criam débito técnico e perdem rastreabilidade.

### IV. Test-First para Lógica de Negócio (NON-NEGOTIABLE)

Serviços, hooks e utils de negócio DEVEM ter testes Vitest antes de ir para produção.
O CI bloqueia merge abaixo de 40% de cobertura global (statements, branches, functions, lines).
Testes E2E Playwright DEVEM cobrir todos os critical paths (`tests/e2e/critical-paths/`).
Mocks do Firebase DEVEM usar o padrão já definido em `tests/setup.ts` — não criar mocks ad hoc.

**Rationale**: Aplicação médica. Bugs em prontuários, agendamentos e financeiro causam dano real a pacientes e clínicas.

### V. Observabilidade Obrigatória — Sentry + PostHog + Audit Log

Todo erro não tratado DEVE ser capturado pelo `SentryErrorBoundary` ou `captureError()` de `lib/sentry.ts`.
Eventos de produto (criação de paciente, agendamento, uso de AI) DEVEM ser rastreados via `capturePostHogEvent()`.
Toda ação sensível (dados clínicos, financeiro, export, AI) DEVE ser logada via `logAudit()` de `services/auditLog.ts`.
Web Vitals (LCP, INP, CLS) DEVEM ser reportados — já configurados em `lib/performance.ts`.

**Rationale**: Sem observabilidade, bugs em produção são descobertos por reclamações de usuários. Audit log é obrigação LGPD para dados de saúde.

### VI. Segurança e LGPD — Dados de Saúde São Sensíveis

Regras do Firestore (`firestore.rules`) DEVEM ser atualizadas junto com qualquer nova coleção.
`audit_logs` é imutável: apenas `create` permitido para clientes autenticados; `update`/`delete` são `false`.
Variáveis de ambiente sensíveis NUNCA aparecem no código-fonte — usar Firebase Secrets ou `.env.local` (gitignored).
Dados de pacientes nunca aparecem em logs de console, mensagens de erro ou analytics.
VITE_ prefixado: apenas chaves públicas (Firebase config, PostHog key, Maps key). Segredos ficam no backend.

**Rationale**: LGPD Art. 11 classifica dados de saúde como sensíveis. Vazamento implica multa de até 2% do faturamento e dano reputacional irreparável.

### VII. Estado com Zustand + TanStack Query — Sem Context API para Estado Global

Estado global de UI e auth DEVE usar Zustand (`stores/`).
Dados do servidor (Firestore, Data Connect) DEVEM ser gerenciados com TanStack Query (`@tanstack/react-query`).
`useEffect + useState` para busca de dados é permitido apenas em componentes legados em processo de migração — novos componentes DEVEM usar `useQuery`.
Context API é reservada apenas para providers de infraestrutura (AuthProvider, ThemeProvider).

**Rationale**: Context API re-renderiza toda a árvore. TanStack Query oferece cache, stale-while-revalidate e deduplicação automática — essencial para um dashboard com muitas queries simultâneas.

## Stack & Tecnologia

**Linguagem**: TypeScript 5.8+ com `strict: true`
**Framework UI**: React 19 + Vite 8 (Rolldown)
**Estilo**: Tailwind CSS v4 com `@theme` OKLCH — sem CSS-in-JS
**Estado**: Zustand (global) + TanStack Query (servidor)
**Backend**: Firebase Cloud Functions v2 (Node.js 22)
**Banco Operacional**: Cloud Firestore (southamerica-east1)
**Banco Analítico**: Firebase Data Connect → PostgreSQL (`fisio-flow-dc`)
**Auth**: Firebase Authentication
**Storage**: Firebase Cloud Storage
**AI**: Genkit 1.x + Gemini 2.5 Flash/Pro (Vertex AI southamerica-east1)
**Monitoramento**: Sentry (erros) + PostHog (analytics) + Web Vitals
**Testes**: Vitest (unit) + Playwright (E2E)
**Linting**: Biome 2.x (lint + format) + tsc --noEmit
**CI/CD**: GitHub Actions → Firebase Hosting

**Proibido**: Express/Hono no frontend, `any` implícito, chamadas REST diretas ao Gemini, Context API para estado de dados.

## Quality Gates

Todo Pull Request para `main` DEVE passar em todos os gates abaixo antes do merge:

1. **Biome check** — `npm run lint` sem erros
2. **Type check** — `npm run type-check` sem erros nos arquivos modificados
3. **Unit tests** — `npm run test:unit` ≥ 40% cobertura global
4. **Build** — `npm run build` sem erros
5. **E2E critical paths** — `npm run test:e2e:critical` passando

Exceções requerem comentário `// CONSTITUTION-EXCEPTION: <justificativa>` no código e aprovação explícita no PR.

Commits DEVEM seguir Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

Pre-commit hook (`husky` + `lint-staged`) executa `biome check --write` automaticamente em arquivos staged.

## Governance

Esta constituição supersede qualquer decisão arquitetural anterior não documentada.
Toda decisão que contradiz um princípio DEVE ser registrada como `CONSTITUTION-EXCEPTION` com justificativa técnica.

**Processo de emenda**:
1. Abrir PR com mudança em `.specify/memory/constitution.md`
2. Incrementar `CONSTITUTION_VERSION` conforme semver (MAJOR = quebra de princípio, MINOR = adição, PATCH = clarificação)
3. Atualizar templates dependentes se necessário
4. Aprovar com ao menos uma revisão

**Compliance**: Em toda PR, revisar se novos arquivos respeitam princípios I (TypeScript), IV (testes), V (observabilidade) e VI (segurança).

**Version**: 1.0.0 | **Ratified**: 2026-04-17 | **Last Amended**: 2026-04-17
