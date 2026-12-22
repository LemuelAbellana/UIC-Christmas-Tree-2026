/** The database for these tests. Stops everything unless it is clearly a test database. */
export function testDatabaseUrl(): string {
  const url = process.env.E2E_DATABASE_URL;
  if (!url)
    throw new Error(
      "E2E_DATABASE_URL is missing. Set it to a separate test database: these tests delete messages, goals and votes.",
    );
  const name = URL.canParse(url) ? new URL(url).pathname.slice(1) : "";
  assertTestName(name);
  return url;
}

export function assertTestName(name: string) {
  if (!name.endsWith("_test"))
    throw new Error(
      `Refusing to run: the database name must end in "_test", but it is "${name}". These tests delete messages, goals and votes.`,
    );
}
