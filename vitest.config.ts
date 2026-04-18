import path, { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const dirname =
  typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      // Only measure coverage for business logic — UI components are covered by E2E
      include: ["stores/**", "services/**", "lib/**", "hooks/**"],
      exclude: [
        "**/*.d.ts",
        "**/*.config.*",
        "**/generated/**",
        // Firebase infrastructure wrappers — tested via E2E with emulators
        "lib/firebase.ts",
        "lib/analytics.ts",
        "lib/fcm.ts",
        "lib/maps.ts",
        "lib/remote-config.ts",
        // Firebase service wrappers — too many side effects for unit tests
        "services/api.ts",
        "services/aiService.ts",
        "services/notifications.ts",
        "services/vision.ts",
        "services/storage.ts",
        "services/tasks.ts",
        "services/whatsapp.ts",
        "services/pdfReport.ts",
        "services/exportService.ts",
        "services/meet.ts",
        "services/clinicalData.ts",
        "services/calendar.ts",
        // Router hook — needs DOM + Firebase
        "hooks/useRouter.tsx",
        "hooks/useRemoteConfig.ts",
        "hooks/useNotifications.ts",
        "hooks/useAutocomplete.ts",
      ],
      thresholds: {
        statements: 35,
        branches: 5, // Firebase conditional branches only testable with emulators
        functions: 40,
        lines: 38,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          environment: "jsdom",
          globals: true,
          setupFiles: ["./tests/setup.ts"],
          exclude: ["**/node_modules/**", "**/dist/**", "**/e2e/**", "**/google-cloud-sdk/**"],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: "chromium",
              },
            ],
          },
        },
      },
    ],
  },
});
