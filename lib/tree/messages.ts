import "server-only";
import type { Audience } from "@/lib/audience";
import { db } from "@/lib/db";
import { ORNAMENTS_EACH } from "@/lib/tree/limits";
import { numbersOn, placeOf, stepsTo, treesFor } from "@/lib/tree/spots";

const PAGE_SIZE = 60;

export type Ornament = {
  id: number;
  audience: Audience;
  body: string;
  name: string | null;
};
/** `tree` counts from 0. */
export type PlacedOrnament = Ornament & ReturnType<typeof placeOf>;

/**
 * The tree in the center, and the visible ornaments of that tree and of the two on each side.
 * `wanted` counts from 1. Without it the last two trees are in view, the newest on the right.
 * Hidden messages keep their number, so nothing else moves when one is hidden.
 */
export async function getTrees(wanted?: number) {
  const sql = db();
  const [{ sent }] = await sql<
    { sent: number }[]
  >`select count(*)::int as sent from messages`;
  const trees = treesFor(sent);
  const center = wanted && wanted <= trees ? wanted - 1 : trees - 2;
  const numbers = Array.from({ length: trees }, (_, tree) => tree)
    .filter((tree) => Math.abs(stepsTo(tree, center, trees)) <= 2)
    .flatMap(numbersOn);
  const rows = await sql<(Ornament & { number: number })[]>`
    select id::int, audience, body, name, number from (
      select messages.*, (row_number() over (order by id) - 1)::int as number
      from messages
    ) numbered
    where not hidden and number = any(${numbers}::int[])`;
  const ornaments: PlacedOrnament[] = rows.map(({ number, ...ornament }) => ({
    ...ornament,
    ...placeOf(number),
  }));
  return { trees, center, ornaments };
}

/** How many ornaments this browser can still hang. Hidden ones count as used. */
export async function ornamentsLeft(visitorId: string | null): Promise<number> {
  if (!visitorId) return ORNAMENTS_EACH;
  const [{ used }] = await db()<{ used: number }[]>`
    select count(*)::int as used from messages where visitor_id = ${visitorId}`;
  return Math.max(0, ORNAMENTS_EACH - used);
}

/** How many visible messages there are, in total and for each audience. */
export async function countMessages(): Promise<
  Record<Audience | "all", number>
> {
  const rows = await db()<{ audience: Audience; count: number }[]>`
    select audience, count(*)::int as count
    from messages
    where not hidden
    group by audience`;
  const counts = { all: 0, mentor: 0, friend: 0, myself: 0, uic: 0 };
  for (const row of rows) {
    counts[row.audience] = row.count;
    counts.all += row.count;
  }
  return counts;
}

/** One page, newest first. Without an audience it lists everyone's. Pass `next` back as `before` for the older ones. */
export async function listMessages(
  audience: Audience | null,
  before: string | null,
): Promise<{
  messages: (Ornament & { createdAt: Date })[];
  next: number | null;
}> {
  const sql = db();
  const rows = await sql<(Ornament & { createdAt: Date })[]>`
    select id::int, audience, body, name, created_at as "createdAt"
    from messages
    where not hidden ${audience ? sql`and audience = ${audience}` : sql``}
      ${before ? sql`and id < ${before}` : sql``}
    order by messages.id desc -- not the int copy above, so the index is used
    limit ${PAGE_SIZE + 1}`;
  const messages = rows.slice(0, PAGE_SIZE);
  return {
    messages,
    next: rows.length > PAGE_SIZE ? messages[PAGE_SIZE - 1].id : null,
  };
}
