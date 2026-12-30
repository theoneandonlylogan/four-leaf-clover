import bcrypt from "bcryptjs";
import { PUZZLE_DAYS } from "@/data/puzzles";

type Query = <T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
) => Promise<T[]>;

export async function seedIfEmpty(query: Query): Promise<void> {
  const count = (
    await query<{ n: string | number }>("select count(*) as n from puzzles")
  )[0];
  if (Number(count?.n ?? 0) > 0) {
    await ensureDemoUser(query);
    return;
  }

  for (const day of PUZZLE_DAYS) {
    const puzzleId = crypto.randomUUID();
    await query("insert into puzzles (id, puzzle_date) values ($1,$2)", [
      puzzleId,
      day.date,
    ]);
    for (const [index, question] of day.questions.entries()) {
      await query(
        `insert into questions
          (id, puzzle_id, position, prompt, category, list_id, closed, wiki_hints, synonyms)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          crypto.randomUUID(),
          puzzleId,
          index + 1,
          question.prompt,
          question.category,
          question.listId ?? null,
          Boolean(question.closed),
          JSON.stringify(question.wikiHints ?? []),
          JSON.stringify(question.synonyms ?? {}),
        ],
      );
    }
  }

  await ensureDemoUser(query);
}

async function ensureDemoUser(query: Query): Promise<void> {
  const existing = (
    await query<{ id: string }>(
      "select id from users where email = $1",
      ["demo@clover.local"],
    )
  )[0];
  if (existing) return;
  const passwordHash = await bcrypt.hash("cloverleaf", 10);
  await query(
    `insert into users (id, email, password_hash, display_name)
     values ($1,$2,$3,$4)`,
    [crypto.randomUUID(), "demo@clover.local", passwordHash, "Demo"],
  );
}
