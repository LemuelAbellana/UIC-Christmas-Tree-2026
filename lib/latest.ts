import "server-only";
import { db } from "@/lib/db";

/**
 * Changes when a message or goal is added or hidden, so open pages know when to load again.
 * All and visible ones apart: hiding one while another arrives must change it too.
 */
export async function latest(): Promise<string> {
  const [{ version }] = await db()<{ version: string }[]>`
    select concat_ws('-', m.sent, m.visible, g.sent, g.visible) as version
    from
      (select count(*) as sent, count(*) filter (where not hidden) as visible from messages) m,
      (select count(*) as sent, count(*) filter (where not hidden) as visible from goals) g`;
  return version;
}
