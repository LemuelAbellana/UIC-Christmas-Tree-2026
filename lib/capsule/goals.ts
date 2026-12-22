import "server-only";
import { db } from "@/lib/db";

const PAGE_SIZE = 60;

type Goal = { id: string; body: string; name: string | null; createdAt: Date };

export async function countGoals(): Promise<number> {
  const [row] = await db()<{ count: number }[]>`
    select count(*)::int as count from goals where not hidden`;
  return row.count;
}

/** One page of goals, newest first. Pass `next` back as `before` to get the older ones. */
export async function listGoals(
  before: string | null,
): Promise<{ goals: Goal[]; next: string | null }> {
  const sql = db();
  const rows = await sql<Goal[]>`
    select id, body, name, created_at as "createdAt" from goals
    where not hidden ${before ? sql`and id < ${before}` : sql``}
    order by id desc
    limit ${PAGE_SIZE + 1}`;
  const goals = rows.slice(0, PAGE_SIZE);
  return {
    goals,
    next: rows.length > PAGE_SIZE ? goals[PAGE_SIZE - 1].id : null,
  };
}
