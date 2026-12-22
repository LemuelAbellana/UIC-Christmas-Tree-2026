"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { NETWORK_BUSY, networkIsBusy } from "@/lib/rate-limit";
import { ensureVisitorId } from "@/lib/visitor";

type Result = { ok: true } | { ok: false; error: string };

/** Says what the answer should be instead of "switch it", so a repeated request changes nothing. */
export async function setAttending(
  eventId: number,
  attending: boolean,
): Promise<Result> {
  // Anyone can call a server action with any values, whatever the types say.
  if (!Number.isInteger(eventId) || typeof attending !== "boolean")
    return { ok: false, error: "Something went wrong. Please try again." };
  if (await networkIsBusy("vote")) return { ok: false, error: NETWORK_BUSY };

  const sql = db();
  // Compared as text so a number too big for the id column is "not found", not a crash.
  const [event] = await sql<{ id: number }[]>`
    select id from events where id::text = ${String(eventId)}
  `;
  if (!event)
    return { ok: false, error: "This event is no longer on the timeline." };

  const visitorId = await ensureVisitorId();
  if (attending)
    await sql`
      insert into event_attendees (event_id, visitor_id)
      values (${event.id}, ${visitorId})
      on conflict do nothing
    `;
  else
    await sql`
      delete from event_attendees
      where event_id = ${event.id} and visitor_id = ${visitorId}
    `;

  refresh(); // sends the new count back, and keeps it right after going Back
  return { ok: true };
}
