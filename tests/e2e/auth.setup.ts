import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test as setup } from "@playwright/test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const authFile = path.join(__dirname, "../.auth/user.json");

setup("autenticar usuário de teste", async ({ page }) => {
  const email = process.env.E2E_TEST_USER_EMAIL;
  const password = process.env.E2E_TEST_USER_PASSWORD;

  if (!email || !password) {
    console.warn(
      "E2E_TEST_USER_EMAIL / E2E_TEST_USER_PASSWORD não configurados — pulando auth setup"
    );
    return;
  }

  await page.goto("/login");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/senha|password/i).fill(password);
  await page.getByRole("button", { name: /entrar|login|sign in/i }).click();

  await expect(page).toHaveURL(/\/(dashboard|agenda|patients|$)/, { timeout: 15000 });

  await page.context().storageState({ path: authFile });
});
