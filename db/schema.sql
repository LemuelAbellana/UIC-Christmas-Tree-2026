-- UIC Christmas Tree 2026: tables.
-- Safe to run more than once: it only creates what is missing and never deletes data.
-- To hide a message or goal from the site, set its "hidden" column to true.

create table if not exists messages (
  id bigint generated always as identity primary key,
  audience text not null check (audience in ('mentor', 'friend', 'myself', 'uic')),
  body text not null check (char_length(body) between 10 and 200),
  name text check (char_length(name) between 1 and 40), -- empty (null) shows as "Anonymous"
  visitor_id uuid not null, -- random id kept in the visitor's browser cookie
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_visitor_idx on messages (visitor_id, created_at desc);

create table if not exists goals (
  id bigint generated always as identity primary key,
  body text not null check (char_length(body) between 1 and 500),
  name text check (char_length(name) between 1 and 40),
  visitor_id uuid not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists goals_visitor_idx on goals (visitor_id, created_at desc);

create table if not exists events (
  id integer generated always as identity primary key,
  slug text not null unique, -- also the photo's file name: public/events/<slug>.webp
  month smallint not null check (month between 1 and 12),
  title text not null,
  partners text,
  description text not null,
  photo_alt text not null
);

-- One row per person per event, so one browser counts once.
create table if not exists event_attendees (
  event_id integer not null references events (id) on delete cascade,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (event_id, visitor_id)
);

-- Stops any query after 5 seconds, so one stuck query can't make every visitor wait.
-- Counts for new connections: restart the site after running this.
do $$ begin
  execute format('alter database %I set statement_timeout = %L', current_database(), '5s');
end $$;
