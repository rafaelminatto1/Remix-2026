import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const authFile = path.join(__dirname, "../../.auth/user.json");

test.describe("Cadastro de paciente", () => {
  test.use({ storageState: authFile });

  test.skip(!process.env.E2E_TEST_USER_EMAIL, "Requer credenciais de teste configuradas");

  test("deve acessar lista de pacientes autenticado", async ({ page }) => {
    await page.goto("/patients");
    await expect(page).not.toHaveURL(/login/);
    await expect(page.getByRole("heading", { name: /paciente/i })).toBeVisible({ timeout: 10000 });
  });
});
