// pnpm validate:content — fails (exit 1) on any content error; prints stale warnings.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { CONCEPT_SLUGS } from "../src/lib/content/concepts";
import { validateContent } from "../src/lib/content/validate";

const dir = join(import.meta.dirname, "..", "content", "questions");
const files: Record<string, unknown> = {};
const parseErrors: string[] = [];

for (const name of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  try {
    files[name.replace(/\.json$/, "")] = JSON.parse(
      readFileSync(join(dir, name), "utf8"),
    );
  } catch (e) {
    parseErrors.push(`${name}: JSON inválido — ${(e as Error).message}`);
  }
}

const report = validateContent(files, CONCEPT_SLUGS);
const errors = [...parseErrors, ...report.errors];

for (const w of report.warnings) console.warn(`⚠ ${w}`);
for (const e of errors) console.error(`✗ ${e}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} erro(s) no conteúdo.`);
  process.exit(1);
}
console.log(
  `✓ ${report.questions.length} perguntas válidas (${report.questions.filter((q) => q.active).length} ativas).`,
);
