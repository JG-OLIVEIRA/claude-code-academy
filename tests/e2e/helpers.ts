import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

type Q = { id: string; answer: boolean; explanation: string };

// The e2e runner reads the answer key from disk to play deliberately; the
// browser never receives it before answering.
export const answerKey: Map<string, Q> = new Map(
  ["iniciante", "intermediario", "avancado", "especialista"].flatMap((t) =>
    (
      JSON.parse(
        readFileSync(
          join(__dirname, "../../content/questions", `${t}.json`),
          "utf8",
        ),
      ) as Q[]
    ).map((q) => [q.id, q] as const),
  ),
);

export async function currentQuestionId(page: Page): Promise<string> {
  const id = await page
    .getByTestId("statement")
    .getAttribute("data-question-id");
  if (!id) throw new Error("no question id");
  return id;
}

/** Plays a full round with the mouse; answers correctly for the first `correct` questions. */
export async function playRound(page: Page, correct: number) {
  for (let i = 0; i < 10; i++) {
    await page
      .getByTestId("progress-label")
      .filter({ hasText: `Pergunta ${i + 1} de 10` })
      .waitFor();
    const q = answerKey.get(await currentQuestionId(page))!;
    const choice = i < correct ? q.answer : !q.answer;
    await page
      .getByRole("button", { name: choice ? /Verdadeiro/ : /Falso/ })
      .click();
    await page.getByTestId("feedback").waitFor();
    await page
      .getByRole("button", { name: i === 9 ? /Ver resultado/ : /Próxima/ })
      .click();
  }
  await page.waitForURL(/\/resultado\//);
}
