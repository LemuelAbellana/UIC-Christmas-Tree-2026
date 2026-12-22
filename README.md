# UIC Christmas Tree 2026

A holiday site for the University of the Immaculate Conception by GDG on Campus UIC and USG. What it does and how it looks: `CONCEPT-2026.md`.

For local development only.

## Run it

1. In DBeaver, create a database named `uic_christmas_tree` and run `db/schema.sql`, then `db/events.sql`.
2. Create `.env.local` with `DATABASE_URL=postgres://USERNAME:PASSWORD@localhost:5432/uic_christmas_tree`
3. `npm install`, then `npm run dev`, and open http://localhost:3000.

`npm run check` runs every check. To hide a message or goal, set its `hidden` column to `true` in DBeaver. The blocked words are in `lib/bad-words.ts`.

To change an event, edit `db/events.json`, run `node scripts/prepare-events.mjs`, then run `db/events.sql` again. It needs the original photos in Downloads. `db/events.json` is only on the owner's computer; it is not in git.

## Browser tests

They click through the whole site at phone, iPad and computer size in Chrome. **Every run empties the messages, goals and votes of its database**, so it needs its own one and refuses any name that does not end in `_test`.

1. In DBeaver, create a database called `uic_christmas_tree_test` and run `db/schema.sql`, then `db/events.sql` in it.
2. `npm run build`
3. `E2E_DATABASE_URL="postgres://USERNAME:PASSWORD@localhost:5432/uic_christmas_tree_test" npm run e2e`
