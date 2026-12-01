import { expect, test, type Page } from "@playwright/test";

const addReserve = async (page: Page, name: string, pct: string) => {
  await page.getByRole("button", { name: "Nova Reserva" }).click();
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Porcentagem (%)").fill(pct);
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
};

test("salvar registro, ver em Estatísticas, lixeira, restaurar e excluir", async ({ page }) => {
  await page.goto("/");
  const fab = page.getByRole("button", { name: /Salvar registro|Registro salvo/ });

  // Sem capital e reservas: botão não aparece.
  await expect(fab).toHaveCount(0);

  await page.getByPlaceholder("0,00").fill("2.500,00");
  await expect(fab).toHaveCount(0);
  await addReserve(page, "Investir", "40");

  // Pronto pra salvar.
  await expect(fab).toHaveAccessibleName("Salvar registro");
  await expect(fab).toBeEnabled();
  await expect(page.getByText("R$ 1.000,00").first()).toBeVisible(); // 40% de 2.500 (parse BR)

  await fab.click();
  await expect(fab).toHaveAccessibleName("Registro salvo");
  await expect(fab).toBeDisabled();

  // Alterar input reativa; voltar ao valor salvo desativa de novo.
  await page.getByPlaceholder("0,00").fill("3000");
  await expect(fab).toBeEnabled();
  await page.getByPlaceholder("0,00").fill("2500");
  await expect(fab).toBeDisabled();

  // Estatísticas mostra o registro real (sem dados fictícios).
  await page.locator("header nav").getByRole("link", { name: "Estatísticas" }).click();
  await expect(page.getByText("Dados fictícios")).toHaveCount(0);
  await expect(page.getByText("Histórico(1)")).toBeVisible();
  await expect(page.getByText("Investir R$ 1.000,00")).toBeVisible();

  // Lixeira → restaurar.
  await page.getByRole("button", { name: "Mover para a lixeira" }).click();
  await expect(page.getByText("Dados fictícios")).toBeVisible();
  await page.getByRole("button", { name: /Lixeira/ }).click();
  await page.getByRole("button", { name: "Restaurar" }).click();
  await expect(page.getByText("Histórico(1)")).toBeVisible();

  // Lixeira → excluir definitivamente (com confirmação).
  await page.getByRole("button", { name: "Mover para a lixeira" }).click();
  // a lixeira continua expandida da interação anterior
  await page.getByRole("button", { name: "Excluir definitivamente" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(page.getByRole("button", { name: /Lixeira/ })).toHaveCount(0);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("budget.records")!));
  expect(stored).toEqual([]);
});

test("registro persiste após recarregar", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("0,00").fill("1000");
  await addReserve(page, "Lazer", "10");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await page.goto("/estatisticas");
  await page.reload();
  await expect(page.getByText("Lazer R$ 100,00")).toBeVisible();
});
