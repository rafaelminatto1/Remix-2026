# Roadmap de Paridade com Produção
### FisioFlow-Remix → Nível fisioflow-51658291

> **Objetivo:** Elevar o FisioFlow-Remix ao mesmo nível de qualidade, infraestrutura e funcionalidades do fisioflow-51658291, tornando-o pronto para produção como SaaS.
>
> Data de criação: Abril 2026  
> Estimativa total: **14–18 semanas**

---

## Diagnóstico Atual

| Critério | Status | Prioridade |
|---|---|---|
| ESLint / Biome | ❌ Ausente | 🔴 Crítico |
| Pre-commit hooks (Husky) | ❌ Ausente | 🔴 Crítico |
| Testes unitários (Vitest) | ❌ Ausente | 🔴 Crítico |
| Testes E2E (Playwright) | ❌ Ausente | 🔴 Crítico |
| CI/CD (GitHub Actions) | ❌ Ausente | 🔴 Crítico |
| Monitoramento de erros (Sentry) | ❌ Ausente | 🔴 Crítico |
| Analytics de produto (PostHog) | ❌ Ausente | 🟡 Alto |
| Zustand (state management) | ❌ Context API apenas | 🟡 Alto |
| TanStack Query (server state) | ❌ Ausente | 🟡 Alto |
| React Router v7 | ❌ Router custom | 🟡 Alto |
| Stripe (pagamentos) | ❌ Ausente | 🟡 Alto |
| Mobile nativo (React Native) | ❌ Ausente | 🟠 Médio |
| Storybook (docs componentes) | ❌ Ausente | 🟠 Médio |
| Audit Logs / LGPD | ❌ Básico | 🟠 Médio |
| TypeScript strict melhorado | ⚠️ Parcial | 🟠 Médio |
| Firestore security rules | ✅ Excelente | — |
| Code splitting / bundling | ✅ Bem configurado | — |
| Offline support (PWA) | ✅ Presente | — |
| .env.example documentado | ✅ Presente | — |

---

## Visão Geral das Fases

```
Semana  1–2   │ FASE 1: Qualidade de Código (ESLint, Husky, TypeScript)
Semana  2–5   │ FASE 2: Infraestrutura de Testes (Vitest + Playwright)
Semana  5–6   │ FASE 3: CI/CD (GitHub Actions)
Semana  6–7   │ FASE 4: Monitoramento (Sentry + PostHog)
Semana  7–10  │ FASE 5: Arquitetura (Zustand + TanStack Query + React Router v7)
Semana 10–12  │ FASE 6: Pagamentos (Stripe)
Semana 12–16  │ FASE 7: Mobile Nativo (React Native + Expo)
Semana 16–18  │ FASE 8: Documentação e Qualidade Final (Storybook + Audit Logs)
```

---

## FASE 1 — Qualidade de Código
**Duração:** 1–2 semanas  
**Impacto:** Previne bugs antes de chegarem ao repositório

### 1.1 Biome (Linting + Formatting)

**Por que Biome e não ESLint + Prettier?**
Biome é o que o fisioflow-51658291 usa. É 50x mais rápido, uma ferramenta só (lint + format), sem conflitos entre Prettier e ESLint.

**Instalação:**
```bash
npm install --save-dev @biomejs/biome
npx @biomejs/biome init
```

**Criar `biome.json`:**
```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": false,
    "ignore": ["dist", "node_modules", "functions/lib"]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedImports": "error",
        "noUnusedVariables": "error"
      },
      "suspicious": {
        "noConsoleLog": "warn"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "trailingCommas": "es5",
      "semicolons": "always"
    }
  }
}
```

**Adicionar scripts no `package.json`:**
```json
{
  "scripts": {
    "lint": "biome lint ./src ./components ./services ./hooks ./lib ./app",
    "lint:fix": "biome lint --write ./src ./components ./services ./hooks ./lib ./app",
    "fmt": "biome format --write ./src ./components ./services ./hooks ./lib ./app",
    "fmt:check": "biome format ./src ./components ./services ./hooks ./lib ./app",
    "check": "biome check --write ./src ./components ./services ./hooks ./lib ./app",
    "type-check": "tsc --noEmit"
  }
}
```

**Arquivos modificados:**
- `biome.json` (criar)
- `package.json` (atualizar scripts)

---

### 1.2 Pre-commit Hooks com Husky + lint-staged

**Instalação:**
```bash
npm install --save-dev husky lint-staged
npx husky init
```

**Criar `.husky/pre-commit`:**
```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
```

**Criar `.husky/commit-msg`:**
```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx --no -- commitlint --edit "$1"
```

**Adicionar no `package.json`:**
```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "biome check --write",
      "tsc --noEmit --skipLibCheck"
    ],
    "*.{json,md}": [
      "biome format --write"
    ]
  },
  "scripts": {
    "prepare": "husky"
  }
}
```

**Arquivos modificados:**
- `.husky/pre-commit` (criar)
- `.husky/commit-msg` (criar)
- `package.json` (atualizar)

---

### 1.3 TypeScript — Melhorias de Strict Mode

**Atualizar `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/components/*": ["./components/*"],
      "@/services/*": ["./services/*"],
      "@/hooks/*": ["./hooks/*"],
      "@/lib/*": ["./lib/*"],
      "@/types": ["./types.ts"]
    }
  }
}
```

**Arquivos modificados:**
- `tsconfig.json`

---

### Checklist Fase 1

- [ ] `biome.json` criado e configurado
- [ ] Scripts `lint`, `lint:fix`, `fmt`, `fmt:check` no `package.json`
- [ ] Biome rodando sem erros em todo o codebase (`npm run lint`)
- [ ] `.husky/pre-commit` instalado e funcional
- [ ] `lint-staged` configurado
- [ ] TypeScript strict sem erros (`npm run type-check`)
- [ ] `npm run prepare` configurado para setup automático do Husky

---

## FASE 2 — Infraestrutura de Testes
**Duração:** 3 semanas  
**Impacto:** Rede de segurança para refatorações e novas features

### 2.1 Vitest — Testes Unitários e de Integração

**Instalação:**
```bash
npm install --save-dev vitest @vitest/coverage-v8 @vitest/ui
npm install --save-dev @testing-library/react @testing-library/user-event @testing-library/jest-dom
npm install --save-dev jsdom
```

**Criar `vitest.config.ts`:**
```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules", "dist", "functions", "tests"],
      thresholds: {
        statements: 60,
        branches: 60,
        functions: 60,
        lines: 60,
      },
    },
    exclude: ["**/node_modules/**", "**/dist/**", "**/e2e/**"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
});
```

**Criar `tests/setup.ts`:**
```typescript
import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock Firebase
vi.mock("./lib/firebase", () => ({
  db: {},
  auth: { currentUser: null },
  storage: {},
  functions: {},
}));

// Mock Firebase Auth
vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(),
  onAuthStateChanged: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
}));

// Mock Firebase Firestore
vi.mock("firebase/firestore", () => ({
  getFirestore: vi.fn(),
  collection: vi.fn(),
  doc: vi.fn(),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  onSnapshot: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
}));

// Silence console.error in tests
vi.spyOn(console, "error").mockImplementation(() => {});
```

**Adicionar scripts no `package.json`:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:unit": "vitest run",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

**Estrutura de testes a criar:**
```
tests/
├── setup.ts                         # Configuração global
├── unit/
│   ├── services/
│   │   ├── api.test.ts              # Testa CRUD do Firestore
│   │   ├── aiService.test.ts        # Testa flows de AI
│   │   └── whatsapp.test.ts         # Testa integração WhatsApp
│   ├── hooks/
│   │   ├── useAuth.test.tsx         # Testa fluxo de autenticação
│   │   └── useRouter.test.tsx       # Testa navegação custom
│   └── utils/
│       └── formatting.test.ts       # Testa utilitários de formatação
├── components/
│   ├── LoginPage.test.tsx           # Testa formulário de login
│   ├── PatientsList.test.tsx        # Testa listagem de pacientes
│   ├── NewAppointmentModal.test.tsx # Testa criação de agendamento
│   └── SoapEvolutionForm.test.tsx   # Testa formulário SOAP
└── integration/
    ├── auth-flow.test.tsx           # Testa fluxo completo de auth
    └── patient-crud.test.tsx        # Testa CRUD de pacientes
```

**Exemplo de teste para `useAuth` — `tests/unit/hooks/useAuth.test.tsx`:**
```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAuth } from "@/hooks/useAuth";

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna null inicialmente enquanto carrega", () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
  });

  it("retorna usuário autenticado após login", async () => {
    const mockUser = { uid: "123", email: "test@fisioflow.com" };
    // ... setup mock
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeTruthy();
  });
});
```

---

### 2.2 Playwright — Testes E2E

**Instalação:**
```bash
npm install --save-dev @playwright/test
npx playwright install
```

**Criar `playwright.config.ts`:**
```typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ["html"],
    ["json", { outputFile: "playwright-report/results.json" }],
  ],
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      dependencies: ["setup"],
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
```

**Estrutura de testes E2E:**
```
tests/e2e/
├── auth.setup.ts                    # Cria sessão autenticada compartilhada
├── auth/
│   ├── login.spec.ts                # Login com credenciais válidas/inválidas
│   └── logout.spec.ts               # Logout e redirecionamento
├── patients/
│   ├── create-patient.spec.ts       # Cadastrar novo paciente
│   ├── search-patient.spec.ts       # Buscar e filtrar pacientes
│   └── edit-patient.spec.ts         # Editar dados do paciente
├── agenda/
│   ├── create-appointment.spec.ts   # Criar novo agendamento
│   ├── reschedule.spec.ts           # Reagendar consulta
│   └── cancel-appointment.spec.ts   # Cancelar agendamento
├── financial/
│   └── transaction.spec.ts          # Registrar transação financeira
├── ai/
│   └── soap-scribe.spec.ts          # AI Scribe — voz para SOAP
└── critical-paths/
    ├── new-patient-appointment.spec.ts  # Fluxo: novo paciente → primeiro agendamento
    └── session-evolution.spec.ts        # Fluxo: sessão → evolução SOAP → alta
```

**Exemplo — `tests/e2e/patients/create-patient.spec.ts`:**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Cadastro de paciente", () => {
  test.use({ storageState: "playwright/.auth/user.json" });

  test("deve cadastrar novo paciente com sucesso", async ({ page }) => {
    await page.goto("/patients");
    await page.getByRole("button", { name: "Novo Paciente" }).click();

    await page.getByLabel("Nome completo").fill("João da Silva");
    await page.getByLabel("CPF").fill("123.456.789-00");
    await page.getByLabel("Email").fill("joao@email.com");
    await page.getByLabel("Telefone").fill("(11) 99999-9999");

    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Paciente cadastrado com sucesso")).toBeVisible();
    await expect(page.getByText("João da Silva")).toBeVisible();
  });

  test("deve validar CPF inválido", async ({ page }) => {
    await page.goto("/patients");
    await page.getByRole("button", { name: "Novo Paciente" }).click();
    await page.getByLabel("CPF").fill("000.000.000-00");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("CPF inválido")).toBeVisible();
  });
});
```

**Adicionar scripts no `package.json`:**
```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:auth": "playwright test tests/e2e/auth",
    "test:e2e:patients": "playwright test tests/e2e/patients",
    "test:e2e:agenda": "playwright test tests/e2e/agenda",
    "test:e2e:critical": "playwright test tests/e2e/critical-paths",
    "test:e2e:deploy-gate": "playwright test tests/e2e/critical-paths --reporter=line",
    "test:e2e:a11y": "playwright test tests/e2e/accessibility"
  }
}
```

---

### Checklist Fase 2

- [ ] `vitest.config.ts` criado
- [ ] `tests/setup.ts` com mocks do Firebase
- [ ] Scripts `test`, `test:unit`, `test:coverage` no `package.json`
- [ ] Testes para `useAuth` (login, logout, roles)
- [ ] Testes para serviços CRUD (patients, appointments)
- [ ] Testes para componentes críticos (LoginPage, NewAppointmentModal, SoapForm)
- [ ] Coverage ≥ 60% nos caminhos críticos
- [ ] `playwright.config.ts` criado
- [ ] Auth setup compartilhado (`auth.setup.ts`)
- [ ] Testes E2E para: login, criar paciente, criar agendamento, evolução SOAP
- [ ] `test:e2e:deploy-gate` passando localmente

---

## FASE 3 — CI/CD com GitHub Actions
**Duração:** 1 semana  
**Impacto:** Nenhum código quebrado chega ao main

### 3.1 Pipeline Principal

**Criar `.github/workflows/ci.yml`:**
```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  NODE_VERSION: "22"

jobs:
  quality:
    name: Code Quality
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
      - run: npm ci
      - name: Lint
        run: npm run lint
      - name: Type Check
        run: npm run type-check
      - name: Format Check
        run: npm run fmt:check

  unit-tests:
    name: Unit Tests
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
      - run: npm ci
      - name: Run Tests
        run: npm run test:coverage
      - name: Upload Coverage
        uses: codecov/codecov-action@v4
        with:
          token: ${{ secrets.CODECOV_TOKEN }}

  build:
    name: Build
    runs-on: ubuntu-latest
    needs: quality
    env:
      VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
      VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
      VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
      VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
      VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
      VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
      - run: npm ci
      - name: Build
        run: npm run build
      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist/
          retention-days: 1

  e2e-tests:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
      - run: npm ci
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps chromium
      - name: Run E2E Tests (Critical Paths)
        run: npm run test:e2e:deploy-gate
        env:
          CI: true
          E2E_TEST_USER_EMAIL: ${{ secrets.E2E_TEST_USER_EMAIL }}
          E2E_TEST_USER_PASSWORD: ${{ secrets.E2E_TEST_USER_PASSWORD }}
      - name: Upload Playwright Report
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
```

### 3.2 Deploy Automático

**Criar `.github/workflows/deploy.yml`:**
```yaml
name: Deploy to Firebase

on:
  push:
    branches: [main]

jobs:
  deploy:
    name: Deploy
    runs-on: ubuntu-latest
    needs: [unit-tests, e2e-tests]  # só faz deploy se testes passarem
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          # ... outros secrets
      - name: Deploy to Firebase Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          channelId: live
          projectId: ${{ secrets.FIREBASE_PROJECT_ID }}
```

**Configurar secrets no GitHub:**
```
Settings → Secrets → Actions:
- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_PROJECT_ID
- VITE_FIREBASE_STORAGE_BUCKET
- VITE_FIREBASE_MESSAGING_SENDER_ID
- VITE_FIREBASE_APP_ID
- FIREBASE_SERVICE_ACCOUNT (JSON da service account)
- E2E_TEST_USER_EMAIL
- E2E_TEST_USER_PASSWORD
- CODECOV_TOKEN
```

---

### Checklist Fase 3

- [ ] `.github/workflows/ci.yml` criado
- [ ] `.github/workflows/deploy.yml` criado
- [ ] Secrets configurados no GitHub
- [ ] Pipeline passando: lint → type-check → tests → build → e2e → deploy
- [ ] Deploy automático apenas quando todos os checks passam
- [ ] Relatório de cobertura no Codecov

---

## FASE 4 — Monitoramento e Observabilidade
**Duração:** 1 semana  
**Impacto:** Você saberá de bugs antes dos clientes reclamarem

### 4.1 Sentry — Error Tracking

**Instalação:**
```bash
npm install @sentry/react
npm install --save-dev @sentry/vite-plugin
```

**Atualizar `vite.config.ts`:**
```typescript
import { sentryVitePlugin } from "@sentry/vite-plugin";

export default defineConfig({
  plugins: [
    react({ babel: { plugins: [["babel-plugin-react-compiler"]] } }),
    sentryVitePlugin({
      org: "fisioflow",
      project: "fisioflow-remix",
      authToken: process.env.SENTRY_AUTH_TOKEN,
      sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] },
    }),
  ],
  build: {
    sourcemap: true, // necessário para Sentry
  },
  // ... resto da config
});
```

**Criar `lib/sentry.ts`:**
```typescript
import * as Sentry from "@sentry/react";

export function initSentry() {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,     // LGPD: oculta texto sensível
        blockAllMedia: false,
      }),
    ],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    beforeSend(event) {
      // Remove dados sensíveis antes de enviar
      if (event.user) {
        delete event.user.email;
        delete event.user.ip_address;
      }
      return event;
    },
  });
}

export function setSentryUser(uid: string, clinicId: string) {
  Sentry.setUser({ id: uid, clinicId });
}

export function clearSentryUser() {
  Sentry.setUser(null);
}

export function captureError(error: Error, context?: Record<string, unknown>) {
  Sentry.captureException(error, { extra: context });
}
```

**Atualizar `index.tsx`:**
```typescript
import { initSentry } from "./lib/sentry";

initSentry(); // antes de renderizar o app

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Adicionar ao `.env.example`:**
```
VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
SENTRY_AUTH_TOKEN=xxx  # apenas para build/CI
```

---

### 4.2 PostHog — Product Analytics

**Instalação:**
```bash
npm install posthog-js
```

**Criar `lib/analytics.ts`:**
```typescript
import posthog from "posthog-js";

export function initAnalytics() {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;

  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || "https://app.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    session_recording: {
      maskAllInputs: true,    // LGPD: oculta inputs
      maskInputOptions: { password: true },
    },
  });
}

export function identifyUser(uid: string, properties?: Record<string, unknown>) {
  posthog.identify(uid, properties);
}

export function trackEvent(event: string, properties?: Record<string, unknown>) {
  posthog.capture(event, properties);
}

export function resetUser() {
  posthog.reset();
}

// Eventos padronizados
export const Events = {
  PATIENT_CREATED: "patient_created",
  APPOINTMENT_SCHEDULED: "appointment_scheduled",
  APPOINTMENT_CANCELLED: "appointment_cancelled",
  SOAP_SAVED: "soap_evolution_saved",
  AI_SCRIBE_USED: "ai_scribe_used",
  ASSESSMENT_COMPLETED: "assessment_completed",
  PDF_EXPORTED: "pdf_exported",
  WHATSAPP_SENT: "whatsapp_message_sent",
  PAYMENT_RECEIVED: "payment_received",
} as const;
```

**Adicionar ao `.env.example`:**
```
VITE_POSTHOG_KEY=phc_xxxxx
VITE_POSTHOG_HOST=https://app.posthog.com
```

---

### 4.3 Performance Monitoring com Web Vitals

**Instalação:**
```bash
npm install web-vitals
```

**Criar `lib/performance.ts`:**
```typescript
import { onCLS, onFID, onFCP, onLCP, onTTFB } from "web-vitals";
import { trackEvent } from "./analytics";

export function reportWebVitals() {
  onCLS((metric) => trackEvent("web_vital", { name: "CLS", value: metric.value }));
  onFID((metric) => trackEvent("web_vital", { name: "FID", value: metric.value }));
  onFCP((metric) => trackEvent("web_vital", { name: "FCP", value: metric.value }));
  onLCP((metric) => trackEvent("web_vital", { name: "LCP", value: metric.value }));
  onTTFB((metric) => trackEvent("web_vital", { name: "TTFB", value: metric.value }));
}
```

---

### Checklist Fase 4

- [ ] Sentry instalado e configurado (`lib/sentry.ts`)
- [ ] `@sentry/vite-plugin` no `vite.config.ts`
- [ ] Source maps habilitados no build
- [ ] `setSentryUser` chamado após login, `clearSentryUser` após logout
- [ ] Error boundaries do React reportando ao Sentry
- [ ] PostHog instalado e configurado (`lib/analytics.ts`)
- [ ] `identifyUser` chamado após login
- [ ] Eventos principais rastreados (patient_created, appointment_scheduled, etc.)
- [ ] Web Vitals sendo reportados
- [ ] Dados sensíveis mascarados (LGPD compliance)
- [ ] `VITE_SENTRY_DSN` e `VITE_POSTHOG_KEY` no `.env.example`

---

## FASE 5 — Modernização da Arquitetura
**Duração:** 3 semanas  
**Impacto:** Base sustentável para crescimento, state management escalável

### 5.1 Zustand — State Management Global

**Instalação:**
```bash
npm install zustand
npm install --save-dev immer  # para mutations imutáveis
```

**Criar `stores/useAuthStore.ts`:**
```typescript
import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import type { User } from "firebase/auth";

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: "admin" | "clinician" | "receptionist";
  clinicId: string;
  status: "active" | "pending_review" | "inactive";
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        profile: null,
        loading: true,
        setUser: (user) => set({ user }),
        setProfile: (profile) => set({ profile }),
        setLoading: (loading) => set({ loading }),
        logout: () => set({ user: null, profile: null }),
      }),
      {
        name: "fisioflow-auth",
        partialize: (state) => ({ profile: state.profile }), // só persiste o profile
      }
    )
  )
);
```

**Criar `stores/useClinicStore.ts`:**
```typescript
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ClinicSettings {
  id: string;
  name: string;
  timezone: string;
  workingHours: { start: string; end: string };
  features: Record<string, boolean>;
}

interface ClinicState {
  settings: ClinicSettings | null;
  setSettings: (settings: ClinicSettings) => void;
}

export const useClinicStore = create<ClinicState>()(
  devtools((set) => ({
    settings: null,
    setSettings: (settings) => set({ settings }),
  }))
);
```

**Criar `stores/useUIStore.ts`:**
```typescript
import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  theme: "light" | "dark" | "system";
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  theme: "system",
  commandPaletteOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
}));
```

---

### 5.2 TanStack Query — Server State e Cache

**Instalação:**
```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
```

**Criar `lib/queryClient.ts`:**
```typescript
import { QueryClient } from "@tanstack/react-query";
import { captureError } from "./sentry";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30,   // 30 minutos no cache
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error) => captureError(error as Error),
    },
  },
});
```

**Criar `hooks/usePatients.ts`:**
```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { patientsService } from "@/services/api";
import type { Patient } from "@/types";

const PATIENTS_KEY = ["patients"] as const;

export function usePatients(clinicId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, clinicId],
    queryFn: () => patientsService.getAll(clinicId),
    enabled: !!clinicId,
  });
}

export function usePatient(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, "detail", patientId],
    queryFn: () => patientsService.getById(patientId),
    enabled: !!patientId,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Patient, "id">) => patientsService.create(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...PATIENTS_KEY, variables.clinicId] });
    },
  });
}
```

**Adicionar ao `index.tsx`:**
```typescript
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "./lib/queryClient";

// ...
<QueryClientProvider client={queryClient}>
  <App />
  {import.meta.env.DEV && <ReactQueryDevtools />}
</QueryClientProvider>
```

---

### 5.3 React Router v7 — Substituir Router Custom

**Instalação:**
```bash
npm install react-router
```

**Por que migrar:** O router custom em `App.tsx` não tem:
- Rotas tipadas (type-safe params)
- Guards declarativos
- Nested routing
- Data loaders
- Lazy loading integrado

**Criar `app/router.tsx`:**
```typescript
import { createBrowserRouter, redirect } from "react-router";
import { lazy, Suspense } from "react";
import { AppLayout } from "@/components/AppLayout";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useAuthStore } from "@/stores/useAuthStore";

const requireAuth = () => {
  const { user } = useAuthStore.getState();
  if (!user) return redirect("/login");
  return null;
};

const r = (Component: React.LazyExoticComponent<any>) => (
  <Suspense fallback={<LoadingScreen />}><Component /></Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: lazy(() => import("@/app/login/page")),
  },
  {
    path: "/",
    Component: AppLayout,
    loader: requireAuth,
    children: [
      { index: true, Component: lazy(() => import("@/app/page")) },
      { path: "patients", Component: lazy(() => import("@/app/patients/page")) },
      { path: "patients/:id/evolution", Component: lazy(() => import("@/app/patients/[id]/evolution/page")) },
      { path: "agenda", Component: lazy(() => import("@/app/agenda/page")) },
      { path: "financial", Component: lazy(() => import("@/app/financial/page")) },
      // ... demais rotas
    ],
  },
]);
```

---

### Checklist Fase 5

- [ ] Zustand instalado, stores criadas (auth, clinic, UI)
- [ ] Context API de auth migrada para `useAuthStore`
- [ ] Context API de tema migrada para `useUIStore`
- [ ] TanStack Query instalado e configurado
- [ ] `queryClient.ts` com defaults e error reporting para Sentry
- [ ] `usePatients`, `useAppointments` e `usePatient` hooks criados
- [ ] Componentes principais usando TanStack Query ao invés de `useEffect + setState`
- [ ] React Router v7 instalado
- [ ] `app/router.tsx` com todas as rotas migradas
- [ ] Auth guard declarativo no router
- [ ] Router custom em `App.tsx` removido

---

## FASE 6 — Pagamentos com Stripe
**Duração:** 2 semanas  
**Impacto:** Monetização do SaaS

### 6.1 Instalação e Configuração

**Instalação:**
```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
# Na pasta functions:
cd functions && npm install stripe
```

**Criar `services/stripe.ts` (frontend):**
```typescript
import { loadStripe } from "@stripe/stripe-js";

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
```

**Criar `functions/src/stripe.ts` (backend):**
```typescript
import Stripe from "stripe";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

const stripeSecret = defineSecret("STRIPE_SECRET_KEY");

export const createCheckoutSession = onCall(
  { secrets: [stripeSecret] },
  async (request) => {
    const stripe = new Stripe(stripeSecret.value());
    const { priceId, clinicId } = request.data;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.APP_URL}/settings?payment=success`,
      cancel_url: `${process.env.APP_URL}/settings?payment=cancelled`,
      metadata: { clinicId },
    });

    return { sessionId: session.id };
  }
);

export const stripeWebhook = onCall(async (request) => {
  // Processar eventos: payment_succeeded, subscription_cancelled, etc.
});
```

### 6.2 Planos e Módulo de Billing

**Criar `app/billing/page.tsx`:**
- Exibir plano atual da clínica
- Botão para upgrade/downgrade
- Histórico de faturas
- Gerenciar método de pagamento

**Planos sugeridos:**
```typescript
export const PLANS = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 197,
    currency: "BRL",
    features: ["Até 50 pacientes", "1 profissional", "Agendamento básico", "Relatórios simples"],
    stripePriceId: "price_xxx",
  },
  professional: {
    id: "professional",
    name: "Professional",
    price: 397,
    currency: "BRL",
    features: ["Pacientes ilimitados", "5 profissionais", "AI Scribe", "Análise postural", "WhatsApp integrado"],
    stripePriceId: "price_yyy",
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price: 797,
    currency: "BRL",
    features: ["Tudo do Professional", "Profissionais ilimitados", "API access", "Suporte prioritário", "Custom domain"],
    stripePriceId: "price_zzz",
  },
} as const;
```

**Adicionar ao `.env.example`:**
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
# Na Firebase Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
```

---

### Checklist Fase 6

- [ ] Stripe instalado no frontend e no `functions/`
- [ ] `createCheckoutSession` Cloud Function criada
- [ ] Webhook handler para eventos Stripe
- [ ] `app/billing/page.tsx` com UI de planos
- [ ] Plano da clínica salvo no Firestore (`/clinics/{id}/subscription`)
- [ ] Feature flags baseados no plano (limitar funcionalidades por plano)
- [ ] Testes E2E para fluxo de checkout (modo de teste Stripe)

---

## FASE 7 — Mobile Nativo (React Native + Expo)
**Duração:** 4 semanas  
**Impacto:** App nativo para pacientes e profissionais

### 7.1 Estrutura do Monorepo

Transformar o projeto em monorepo com pnpm workspaces:

```
fisioflow/
├── apps/
│   ├── web/           # projeto atual (FisioFlow-Remix)
│   ├── patient-app/   # app do paciente (React Native)
│   └── professional/  # app do profissional (React Native)
├── packages/
│   ├── ui/            # componentes compartilhados
│   ├── core/          # tipos, utilitários, validações
│   └── firebase/      # configuração Firebase compartilhada
├── package.json       # root workspace
└── pnpm-workspace.yaml
```

**`pnpm-workspace.yaml`:**
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### 7.2 Patient App (Expo)

**Criar `apps/patient-app/`:**
```bash
cd apps
npx create-expo-app patient-app --template blank-typescript
cd patient-app
npx expo install expo-camera expo-notifications expo-location @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore
```

**Funcionalidades do Patient App:**
- Login com Firebase Auth
- Ver próximas consultas
- Confirmar/cancelar consulta
- Histórico de sessões e evolução
- Exercícios prescritos com vídeo
- Gamificação (pontos, conquistas, streaks)
- Chat com profissional
- Notificações push

**Funcionalidades do Professional App:**
- Agenda do dia
- Check-in de paciente
- Registrar evolução SOAP com voz (AI Scribe)
- Ver prontuário do paciente
- Prescrever exercícios
- Notificações de alertas

### 7.3 Componentes Compartilhados

**`packages/core/src/types/index.ts`** — tipos compartilhados entre web e mobile  
**`packages/core/src/validation/`** — schemas Zod reutilizados  
**`packages/firebase/src/config.ts`** — config Firebase compartilhada

---

### Checklist Fase 7

- [ ] Monorepo pnpm configurado (`pnpm-workspace.yaml`)
- [ ] `packages/core` com tipos TypeScript compartilhados
- [ ] `apps/patient-app` criado com Expo
- [ ] Auth com Firebase no app do paciente
- [ ] Listagem de consultas e histórico
- [ ] Módulo de exercícios com player de vídeo
- [ ] Notificações push (FCM)
- [ ] `apps/professional-app` criado com Expo
- [ ] AI Scribe no app do profissional (voz → SOAP)
- [ ] Publicar builds de teste no Expo Go

---

## FASE 8 — Documentação e Qualidade Final
**Duração:** 2 semanas  
**Impacto:** Onboarding de novos devs e manutenção a longo prazo

### 8.1 Storybook — Documentação de Componentes

**Instalação:**
```bash
npx storybook@latest init --type react_vite
```

**Componentes prioritários para documentar:**
```
stories/
├── components/
│   ├── Button.stories.tsx
│   ├── Modal.stories.tsx
│   ├── PatientCard.stories.tsx
│   ├── AppointmentCard.stories.tsx
│   ├── SoapForm.stories.tsx
│   ├── WeeklyCalendar.stories.tsx
│   ├── DataTable.stories.tsx
│   └── Charts.stories.tsx
├── pages/
│   ├── LoginPage.stories.tsx
│   └── Dashboard.stories.tsx
└── design-system/
    ├── Colors.stories.tsx
    ├── Typography.stories.tsx
    └── Spacing.stories.tsx
```

**Adicionar scripts:**
```json
{
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  }
}
```

---

### 8.2 Audit Logs e LGPD

**Criar `services/auditLog.ts`:**
```typescript
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type AuditAction =
  | "patient.create" | "patient.update" | "patient.delete" | "patient.view"
  | "appointment.create" | "appointment.cancel" | "appointment.reschedule"
  | "evolution.create" | "evolution.update"
  | "document.upload" | "document.download" | "document.delete"
  | "user.login" | "user.logout" | "user.password_reset"
  | "financial.transaction_create" | "financial.transaction_delete"
  | "export.pdf" | "export.excel";

interface AuditEntry {
  action: AuditAction;
  userId: string;
  clinicId: string;
  resourceId?: string;
  resourceType?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  await addDoc(collection(db, "audit_logs"), {
    ...entry,
    timestamp: serverTimestamp(),
    userAgent: navigator.userAgent,
  });
}
```

**Criar `app/audit/page.tsx`:**
- Tabela de eventos com filtro por ação, usuário e período
- Exportar logs em CSV para compliance

**Firestore rules para audit_logs:**
```
match /audit_logs/{logId} {
  allow read: if isAdmin();
  allow create: if signedIn() && belongsToClinic(request.resource.data.clinicId);
  allow update, delete: if false; // imutável por design
}
```

---

### 8.3 CHANGELOG.md

**Criar `CHANGELOG.md`** seguindo o padrão [Keep a Changelog](https://keepachangelog.com):
```markdown
# Changelog

## [Unreleased]
### Added
- Infraestrutura de testes (Vitest + Playwright)
- Sentry para monitoramento de erros
- PostHog para analytics
- Biome para linting e formatação
- CI/CD com GitHub Actions
- Zustand para state management
- TanStack Query para cache de dados
- Stripe para pagamentos
...
```

---

### Checklist Fase 8

- [ ] Storybook instalado e configurado
- [ ] 8+ componentes críticos documentados no Storybook
- [ ] `services/auditLog.ts` criado com `logAudit()`
- [ ] Audit chamado em: create/update/delete de pacientes, criação de agendamentos, evoluções, exports, login/logout
- [ ] `app/audit/page.tsx` com tabela de eventos (acesso apenas admin)
- [ ] Firestore rules para `audit_logs` (read admin only, create autenticado, sem delete)
- [ ] `CHANGELOG.md` iniciado
- [ ] README.md atualizado com setup completo

---

## Resultado Final Esperado

### Paridade com fisioflow-51658291

| Critério | Antes | Depois | fisioflow-51658291 |
|---|---|---|---|
| ESLint / Biome | ❌ | ✅ Biome | ✅ Biome |
| Pre-commit hooks | ❌ | ✅ Husky | ✅ |
| Testes unitários | ❌ | ✅ Vitest (≥60%) | ✅ Vitest (≥60%) |
| Testes E2E | ❌ | ✅ Playwright | ✅ Playwright |
| CI/CD | ❌ | ✅ GitHub Actions | ✅ Cloudflare Pages |
| Error tracking | ❌ | ✅ Sentry | ✅ Sentry |
| Product analytics | ❌ | ✅ PostHog | ✅ PostHog |
| State management | ⚠️ Context | ✅ Zustand | ✅ Zustand |
| Server state/cache | ❌ | ✅ TanStack Query | ✅ TanStack Query |
| Routing tipado | ❌ | ✅ React Router v7 | ✅ React Router v7 |
| Pagamentos | ❌ | ✅ Stripe | ✅ Stripe |
| Mobile nativo | ❌ | ✅ Expo (2 apps) | ✅ Expo (2 apps) |
| Storybook | ❌ | ✅ | ✅ |
| Audit Logs LGPD | ⚠️ Básico | ✅ Completo | ✅ Completo |
| TypeScript strict | ⚠️ | ✅ | ✅ |

### Diferenciais que o Remix mantém

| Funcionalidade | FisioFlow-Remix | fisioflow-51658291 |
|---|---|---|
| AI Scribe (voz → SOAP) | ✅ Genkit completo | ⚠️ A implementar |
| Análise Postural AI | ✅ Completo | ⚠️ Básico |
| Churn prediction AI | ✅ | ❌ |
| Dashboard Insights AI | ✅ | ❌ |
| Análise financeira AI | ✅ | ❌ |
| OCR de documentos | ✅ Gemini Vision | ❌ |
| Simulador financeiro | ✅ | ❌ |
| Gemini 2.0 Flash | ✅ | ⚠️ Gemini 1.5 |
| Firestore real-time | ✅ | ⚠️ Pooling |
| Offline-first | ✅ Persistente | ⚠️ Service Worker |

---

## Estimativa de Esforço

| Fase | Semanas | Complexidade |
|---|---|---|
| 1 — Qualidade de Código | 1–2 | Baixa |
| 2 — Testes (Vitest + Playwright) | 3 | Alta |
| 3 — CI/CD GitHub Actions | 1 | Baixa |
| 4 — Monitoramento (Sentry + PostHog) | 1 | Baixa |
| 5 — Arquitetura (Zustand + TQ + Router) | 3 | Alta |
| 6 — Pagamentos Stripe | 2 | Média |
| 7 — Mobile (React Native + Expo) | 4 | Muito Alta |
| 8 — Storybook + Audit Logs + LGPD | 2 | Média |
| **Total** | **17–18 semanas** | — |

**Se mobile for postergado para V2:**  
**Fases 1–6 + 8 = 10–12 semanas** para paridade completa excluindo mobile.

---

## Dependências entre Fases

```
FASE 1 (Biome + Husky)
  └── FASE 2 (Testes) ──────────────────┐
       └── FASE 3 (CI/CD) ──────────────┤
            └── FASE 4 (Monitoring)     │
                 └── FASE 5 (Arch)      ├── FASE 8 (Storybook + LGPD)
                      └── FASE 6 (Stripe)│
                           └── FASE 7 (Mobile)
```

Fases 1–4 podem ser executadas em paralelo por diferentes desenvolvedores.  
Fase 5 depende de Fase 1 estar completa.  
Fase 7 (mobile) pode começar em paralelo com Fase 5 se houver outro dev.
