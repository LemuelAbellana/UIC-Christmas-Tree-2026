"use server";

import { refresh } from "next/cache";
import { isAudience } from "@/lib/audience";
import { db } from "@/lib/db";
import { NETWORK_BUSY, networkIsBusy } from "@/lib/rate-limit";
import { checkSubmission } from "@/lib/submission";
import { MESSAGE_LIMITS, ORNAMENTS_EACH } from "@/lib/tree/limits";
import { ensureVisitorId } from "@/lib/visitor";

export async function hangOrnament(
  form: FormData,
): Promise<{ ok: true; id: number } | { ok: false; error: string }> {
  const audience = form.get("audience");
  if (!isAudience(audience))
    return { ok: false, error: "Pick who your message is for." };
  const checked = checkSubmission(form, MESSAGE_LIMITS);
  if (!checked.ok) return checked;
  if (await networkIsBusy("post")) return { ok: false, error: NETWORK_BUSY };

  const visitorId = await ensureVisitorId();
  const sql = db();
  // One at a time: nobody gets around the limit, and ornaments are numbered in the order they are saved.
  // A batch is one transaction in one trip, so the lock never waits for this server. Two statements,
  // because the insert must look at the table after it got the lock.
  const [, [row]] = await sql.batch([
    sql`select pg_advisory_xact_lock(hashtext('hang ornament'))`,
    sql<{ id: number }[]>`
      insert into messages (audience, body, name, visitor_id)
      select ${audience}, ${checked.body}, ${checked.name}, ${visitorId}::uuid
      where ${ORNAMENTS_EACH} > (
        select count(*) from messages where visitor_id = ${visitorId}
      )
      returning id::int`,
  ]);
  refresh();
  if (!row)
    return {
      ok: false,
      error: "Both your ornaments are already up. Thank you!",
    };
  return { ok: true, id: row.id };
}
