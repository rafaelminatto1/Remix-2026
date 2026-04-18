import { expect, test } from "@playwright/test";

test.describe("Login", () => {
  test("deve exibir a página de login", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /fisioflow|entrar|login/i })).toBeVisible();
  });

  test("deve mostrar erro com credenciais inválidas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email/i).fill("invalido@teste.com");
    await page.getByLabel(/senha|password/i).fill("senhaerrada123");
    await page.getByRole("button", { name: /entrar|login/i }).click();

    await expect(page.getByText(/inválid|incorret|erro|error|not found/i)).toBeVisible({
      timeout: 10000,
    });
  });

  test("deve redirecionar ao acessar rota protegida sem login", async ({ page }) => {
    await page.goto("/patients");
    await expect(page).toHaveURL(/login/, { timeout: 8000 });
  });
});
