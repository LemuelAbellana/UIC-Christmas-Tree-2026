"use server";

import { refresh } from "next/cache";
import { GOAL_MAX } from "@/lib/capsule/goal";
import { db } from "@/lib/db";
import { NETWORK_BUSY, networkIsBusy, SLOW_DOWN } from "@/lib/rate-limit";
import { checkSubmission } from "@/lib/submission";
import { ensureVisitorId } from "@/lib/visitor";

export async function sealGoal(
  form: FormData,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const goal = checkSubmission(form, { min: 1, max: GOAL_MAX });
  if (!goal.ok) return goal;
  if (await networkIsBusy("post")) return { ok: false, error: NETWORK_BUSY };

  try {
    const visitorId = await ensureVisitorId();
    const sql = db();
    // One at a time per browser, so two requests at the same moment can't both get in. Same pattern as hangOrnament.
    const [, sealed] = await sql.batch([
      sql`select pg_advisory_xact_lock(hashtext(${visitorId}))`,
      sql`
        insert into goals (body, name, visitor_id)
        select ${goal.body}, ${goal.name}, ${visitorId}::uuid
        where not exists (
          select 1 from goals
          where visitor_id = ${visitorId} and created_at > now() - interval '30 seconds'
        )
        returning id`,
    ]);
    if (sealed.length === 0) return { ok: false, error: SLOW_DOWN };
  } catch (error) {
    console.error("Could not save a goal", error);
    return {
      ok: false,
      error: "We could not seal your goal. Please try again in a moment.",
    };
  }
  refresh(); // sends the new count back with this answer
  return { ok: true };
}
