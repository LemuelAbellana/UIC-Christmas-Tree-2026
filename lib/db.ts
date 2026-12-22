import "server-only";
import postgres from "postgres";

// Next.js reloads files while developing; keeping one connection pool stops it opening a new one each time.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export function db(): postgres.Sql {
  if (globalForDb.sql) return globalForDb.sql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing. Add it to .env.local.");
  return (globalForDb.sql = postgres(url, {
    max: 10,
    // In seconds. If the database is slow or gone, a visitor gets an error instead of waiting forever.
    idle_timeout: 20,
    connect_timeout: 5,
    queue_timeout: 5, // keep it below query_timeout: a query sent just as its time runs out is not canceled
    query_timeout: 8,
    cancel_timeout: 1,
    max_pipeline: 1, // or queries line up behind a stuck one, each with its own 8 seconds
  }));
}
