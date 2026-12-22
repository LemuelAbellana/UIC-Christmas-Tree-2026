import postgres from "postgres";
import { assertTestName, testDatabaseUrl } from "./database";

/** Runs once before all tests: starts them with no messages, goals or votes. */
export default async function setup() {
  const sql = postgres(testDatabaseUrl(), { max: 1, onnotice: () => {} });
  try {
    // Ask the server too: extra options in the address can point to another database.
    const [{ name }] = await sql`select current_database() as name`;
    assertTestName(name);
    const [{ events }] = await sql`select count(*)::int as events from events`;
    if (events === 0)
      throw new Error("The test database has no events. Run db/events.sql.");
    await sql`truncate messages, goals, event_attendees restart identity`;
  } finally {
    await sql.end();
  }
}
