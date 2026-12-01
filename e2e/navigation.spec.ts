import { expect, test } from "@playwright/test";

test.describe("navegação", () => {
  test("desktop: abas no header", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const nav = page.locator("header nav");
    await expect(nav).toBeVisible();
    await nav.getByRole("link", { name: "Estatísticas" }).click();
    await expect(page).toHaveURL(/\/estatisticas$/);
    await expect(page.getByText("Dados fictícios")).toBeVisible();
  });

  test("mobile: barra inferior", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator("header nav")).toBeHidden();
    const bottom = page.locator("body > div nav").last();
    await bottom.getByRole("link", { name: "Estatísticas" }).click();
    await expect(page).toHaveURL(/\/estatisticas$/);
    await bottom.getByRole("link", { name: "Calculadora" }).click();
    await expect(page.getByText("Capital Total")).toBeVisible();
  });
});

test("salvamento automático ao editar carteira aplicada", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "budget.reserveSets",
      JSON.stringify([
        { id: "a", name: "Teste", createdAt: 1, reserves: [{ id: "r1", name: "Lazer", percentage: 20 }] },
      ])
    )
  );
  await page.reload();
  await page.getByRole("button", { name: /Teste/ }).first().click();
  await expect(page.getByText("Aplicado")).toBeVisible();

  await page.getByRole("button", { name: "Nova Reserva" }).click();
  await page.getByLabel("Nome").fill("Investir");
  await page.getByLabel("Porcentagem (%)").fill("30");
  await page.getByRole("button", { name: "Salvar" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Carteira salva automaticamente" })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("budget.reserveSets")!));
  expect(stored[0].reserves.map((r: { name: string }) => r.name)).toEqual(["Lazer", "Investir"]);

  await page.reload();
  await expect(page.getByText("2 reservas")).toBeVisible();
});

test("localStorage corrompido não quebra o app", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("budget.reserveSets", '{"nao":"é lista"'));
  await page.reload();
  await expect(page.getByText("Nenhuma carteira salva")).toBeVisible();
});
