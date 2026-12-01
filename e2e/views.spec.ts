import { expect, test } from "@playwright/test";

test("abas de visualização: clique, swipe e valores preservados", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByPlaceholder("0,00").fill("1.000,00");
  for (const [n, p] of [["Casa", "50"], ["Lazer", "20"]]) {
    await page.getByRole("button", { name: "Nova Reserva" }).click();
    await page.getByLabel("Nome").fill(n);
    await page.getByLabel("Porcentagem (%)").fill(p);
    await page.getByRole("button", { name: "Salvar", exact: true }).click();
  }

  const tab = (name: string) => page.getByRole("tab", { name });
  await expect(tab("Cards")).toHaveAttribute("aria-selected", "true");

  // Clique na aba de pizza: legenda com "Não alocado" (30%).
  await tab("Gráfico de pizza").click();
  await expect(tab("Gráfico de pizza")).toHaveAttribute("aria-selected", "true");
  const pie = page.getByRole("tabpanel", { name: "Gráfico de pizza" });
  await pie.scrollIntoViewIfNeeded();
  await expect(pie.getByText("Não alocado")).toBeInViewport();
  await expect(pie.locator("ul").getByText("R$ 500,00")).toBeVisible();

  // Swipe para a esquerda → barras.
  const box = (await pie.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 40, y, { steps: 10 });
  await page.mouse.up();
  await expect(tab("Gráfico de barras")).toHaveAttribute("aria-selected", "true");

  // Volta para cards: valores intactos.
  await tab("Cards").click();
  await expect(page.getByRole("tabpanel", { name: "Cards" }).getByText("R$ 500,00")).toBeInViewport();
  await expect(page.getByPlaceholder("0,00")).toHaveValue("1.000,00");
});

test("cards e barras ordenados da maior para a menor porcentagem", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Distribuição/ })).toBeVisible();
  for (const [n, p] of [["Pequena", "10"], ["Grande", "50"], ["Media", "25"]]) {
    await page.getByRole("button", { name: "Nova Reserva" }).click();
    await page.getByLabel("Nome").fill(n);
    await page.getByLabel("Porcentagem (%)").fill(p);
    await page.getByRole("button", { name: "Salvar", exact: true }).click();
  }
  const cards = page.getByRole("tabpanel", { name: "Cards" }).locator("p.truncate");
  await expect(cards).toHaveText(["Grande", "Media", "Pequena"]);

  // Editar "Grande" para 5% reordena na hora.
  await page.getByRole("tabpanel", { name: "Cards" }).getByRole("button").first().click();
  await page.getByLabel("Porcentagem (%)").fill("5");
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(cards).toHaveText(["Media", "Pequena", "Grande"]);

  await page.getByRole("tab", { name: "Gráfico de barras" }).click();
  const ticks = page.locator(".recharts-xAxis .recharts-cartesian-axis-tick-value");
  await expect(ticks).toHaveText(["Media", "Pequena", "Grande"]);
});
