import { expect, test } from "@playwright/test";
import { answerKey, currentQuestionId, playRound } from "./helpers";

test("convidado completa a trilha 1 e desbloqueia a trilha 2", async ({
  page,
}) => {
  await page.goto("/trilhas");
  await expect(
    page.locator("#conteudo").getByTestId("track-intermediario"),
  ).toHaveAttribute("data-state", "locked");

  await page.goto("/quiz/iniciante");
  await page.getByRole("button", { name: "Começar rodada" }).click();
  await playRound(page, 8);

  await expect(page.getByTestId("score")).toContainText("8");
  await expect(page.getByTestId("unlocked")).toContainText("Intermediário");
  await expect(page.getByText("O que você errou (2)")).toBeVisible();
  await expect(
    page.getByText("Crie sua conta para salvar progresso"),
  ).toBeVisible();

  await page.goto("/trilhas");
  await expect(
    page.locator("#conteudo").getByTestId("track-intermediario"),
  ).toHaveAttribute("data-state", "unlocked");
  await expect(
    page.locator("#conteudo").getByTestId("track-avancado"),
  ).toHaveAttribute("data-state", "locked");
});

test("nota abaixo de 7 não desbloqueia a próxima trilha", async ({ page }) => {
  await page.goto("/quiz/iniciante");
  await page.getByRole("button", { name: "Começar rodada" }).click();
  await playRound(page, 6);
  await expect(page.getByText("Quase lá")).toBeVisible();
  await expect(page.getByTestId("unlocked")).toHaveCount(0);
});

test("convidado não consegue jogar trilha bloqueada", async ({ page }) => {
  await page.goto("/quiz/avancado");
  await expect(page.getByText("Trilha bloqueada")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Começar rodada" }),
  ).toHaveCount(0);
});

test("a resposta não chega ao cliente antes da escolha", async ({ page }) => {
  const bodies: string[] = [];
  page.on("response", async (res) => {
    try {
      bodies.push(await res.text());
    } catch {
      // redirects / bodies unavailable
    }
  });

  await page.goto("/quiz/iniciante");
  await page.getByRole("button", { name: "Começar rodada" }).click();
  await page.getByTestId("statement").waitFor();
  await page.waitForLoadState("networkidle");

  const html = await page.content();
  const id = await currentQuestionId(page);
  const all = [...bodies, html].join("\n");

  // No explanation of any question in the bank, and no answer key field.
  for (const q of answerKey.values()) expect(all).not.toContain(q.explanation);
  expect(all).not.toMatch(/"answer"\s*:/);
  expect(all).not.toContain('"explanation"');

  // After answering, the feedback arrives.
  await page.getByRole("button", { name: /Verdadeiro/ }).click();
  await expect(page.getByTestId("feedback")).toContainText(
    answerKey.get(id)!.explanation,
  );
});

test("rodada completa só pelo teclado", async ({ page }) => {
  await page.goto("/quiz/iniciante");
  const start = page.getByRole("button", { name: "Começar rodada" });
  // The button is disabled until the session check streams in.
  await expect(start).toBeEnabled();
  await start.focus();
  await page.keyboard.press("Enter");

  for (let i = 0; i < 10; i++) {
    await expect(page.getByTestId("progress-label")).toHaveText(
      `Pergunta ${i + 1} de 10`,
    );
    const q = answerKey.get(await currentQuestionId(page))!;
    await page.keyboard.press(q.answer ? "v" : "f");
    await expect(page.getByTestId("feedback")).toHaveAttribute(
      "data-correct",
      "true",
    );
    // Focus moves to "Próxima"/"Ver resultado"; Enter activates it.
    await expect(
      page.getByRole("button", { name: i === 9 ? /Ver resultado/ : /Próxima/ }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await page.waitForURL(/\/resultado\//);
  await expect(page.getByTestId("score")).toContainText("10");
});

test("feedback é anunciado via aria-live e não depende só de cor", async ({
  page,
}) => {
  await page.goto("/quiz/iniciante");
  await page.getByRole("button", { name: "Começar rodada" }).click();
  const q = answerKey.get(await currentQuestionId(page))!;
  await page
    .getByRole("button", { name: q.answer ? /Falso/ : /Verdadeiro/ })
    .click();
  const live = page.locator('[aria-live="polite"]');
  await expect(live).toContainText("Resposta errada.");
  await expect(live).toContainText(q.answer ? "verdadeira" : "falsa");
});

test("páginas públicas carregam", async ({ page }) => {
  for (const path of [
    "/",
    "/conceitos",
    "/ranking",
    "/privacidade",
    "/login",
  ]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  await page.goto("/conceitos#mcp");
  await expect(page.locator("#mcp")).toBeVisible();
});

test("rotas logadas redirecionam convidados para o login", async ({ page }) => {
  await page.goto("/historico");
  await expect(page).toHaveURL(/\/login\?next=%2Fhistorico/);
});
