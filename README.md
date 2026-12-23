# 🎄 UIC Christmas Tree 2026

A holiday website for the University of the Immaculate Conception, made together by **Google Developer Groups on Campus UIC** and the **University Student Government**.

Visitors can hang a message on a shared Christmas tree, look back at the year's events, and write a goal for next year.

> This project is for local development only. It is not set up for going online.

## What's on the site

| Part | Address | What it does |
| --- | --- | --- |
| Christmas trees | `/` | Hang an ornament with a message for a mentor, a friend, yourself or UIC. Each tree holds 60, and a new tree appears when the last one is full. |
| Our 2026 | `/` | A timeline of the year's events with photos. Visitors can mark "I was there". |
| Time capsule | `/` | Write a goal for next year. Everyone can read the goals right away. |
| All Messages | `/messages` | Every message, sorted by who it is for. |
| All Goals | `/goals` | Every goal, newest first. |
| People Behind | `/people` | The people who made the site. |

Nobody needs an account. Each browser can hang 2 ornaments in total.

## Built with

- [Next.js 16](https://nextjs.org) and React 19, written in TypeScript
- Tailwind CSS 4 for the styling
- PostgreSQL for the data, with plain SQL
- three.js for the 3D moments

## Set it up

You need [Node.js](https://nodejs.org) 22 or newer, [PostgreSQL](https://www.postgresql.org), and a database app such as [DBeaver](https://dbeaver.io).

1. **Create the database.** In DBeaver, create a database named `uic_christmas_tree`. Run `db/schema.sql` in it first, then `db/events.sql`.

2. **Add your database login.** Create a file named `.env.local` in the project folder with this line, using your own username and password:

   ```bash
   DATABASE_URL=postgres://USERNAME:PASSWORD@localhost:5432/uic_christmas_tree
   ```

   Git ignores this file, so your password stays on your computer.

3. **Install and start.**

   ```bash
   npm install
   npm run dev
   ```

4. Open <http://localhost:3000>.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and updates it as you edit |
| `npm run check` | Checks types, code style and formatting, then runs the unit tests and a build. Run it before you commit. |
| `npm run test` | Runs only the unit tests |
| `npm run format` | Tidies the formatting of the code |
| `npm run build` | Makes the finished version of the site |
| `npm run start` | Runs that finished version |

## Common changes

**Hide a message or goal.** In DBeaver, set its `hidden` column to `true`. Don't delete messages: an ornament's place depends on the order they were sent, so deleting one moves the others.

**Change the blocked words.** Edit `lib/bad-words.ts`.

**Add or change a person.** Edit `lib/people.ts` and put the photo in `public/people/`. The steps are at the top of that file.

**Change an event.** This only works on the owner's computer, because `db/events.json` and the original photos are not in git.

1. Edit `db/events.json`.
2. Run `node scripts/prepare-events.mjs`. It remakes the photos and `db/events.sql`.
3. Run `db/events.sql` again in DBeaver. The "I was there" counts are kept.

To remove an event, also delete its row in DBeaver.

## Where things are

```text
app/          Pages
components/   What you see on the pages, grouped by part of the site
lib/          Logic, limits, and reading and saving data
db/           SQL files for the tables and events
public/       Photos, logos and sounds
scripts/      The script that prepares the events
```

## If something goes wrong

- **"DATABASE_URL is missing"**: create `.env.local` as shown in step 2, then restart the site.
- **The page shows an error**: check that PostgreSQL is running, the login in `.env.local` is right, and both SQL files were run.
- **Port 3000 is in use**: Next.js picks another port. Open the address it prints in the terminal.
