// Makes public/events/<slug>.webp and db/events.sql from db/events.json.
// Run from the project folder: node scripts/prepare-events.mjs
// The original photos are only read, never changed.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { cropBox } from "../lib/timeline/crop.ts";

const events = JSON.parse(await readFile("db/events.json", "utf8"));

await mkdir("public/events", { recursive: true });
for (const { slug, source, focus } of events) {
  // autoOrient is the size after the camera's rotation note is applied.
  const { autoOrient } = await sharp(source).metadata();
  // sharp drops all metadata (place, date, camera) unless asked to keep it.
  const { size } = await sharp(source)
    .autoOrient()
    .extract(cropBox(autoOrient.width, autoOrient.height, focus))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(`public/events/${slug}.webp`);
  console.log(`${Math.round(size / 1024)} KB  ${slug}`);
}

const text = (value) =>
  value === null ? "null" : `'${value.replaceAll("'", "''")}'`;
const rows = events.map(
  (e) =>
    `  (${text(e.slug)}, ${e.month}, ${text(e.title)}, ${text(e.partners)}, ${text(e.description)}, ${text(e.alt)})`,
);

await writeFile(
  "db/events.sql",
  `-- Made by scripts/prepare-events.mjs from db/events.json. Edit that file, not this one.
-- Run after schema.sql. Safe to run again: it updates events by slug and keeps everyone's "I was there".
-- It never deletes: an event taken out of events.json must be deleted by hand.

insert into events (slug, month, title, partners, description, photo_alt) values
${rows.join(",\n")}
on conflict (slug) do update set
  month = excluded.month,
  title = excluded.title,
  partners = excluded.partners,
  description = excluded.description,
  photo_alt = excluded.photo_alt;
`,
);
console.log(`${events.length} events written to db/events.sql`);
