-- GeoLens MVP database (Neon Postgres). Three tables, only for the three Musts.
-- Run once in the Neon SQL Editor. Read it before you run it.
-- After this, run scripts/setup-rls.mjs: it adds created_by and turns on Row Level Security.

-- One story = one explainer (Phase 0 has one: the Russia–Ukraine war).
create table stories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,              -- the story's web address, e.g. russia-ukraine-war
  title       text not null,
  summary     text not null,
  background  text,
  reviewed_at timestamptz,                       -- when the editor last reviewed it
  created_at  timestamptz not null default now()
);

-- Must 3 (FR-05): numbered sources with publisher, date and a working link.
create table sources (
  id           uuid primary key default gen_random_uuid(),
  story_id     uuid not null references stories(id) on delete cascade,
  number       integer not null check (number > 0),          -- [1], [2], ... on the page
  publisher    text not null,
  title        text not null,
  published_on date,
  url          text not null check (url ~ '^https://'),      -- links must be https
  created_at   timestamptz not null default now(),
  unique (story_id, number)                                   -- no two [3]s in one story
);

-- Must 1 (FR-03) and Must 2 (FR-04): every claim on the page, with its status.
create table claims (
  id          uuid primary key default gen_random_uuid(),
  story_id    uuid not null references stories(id) on delete cascade,
  kind        text not null check (kind in ('brief', 'timeline', 'account', 'agree', 'disagree')),
  point       text,                     -- the disputed question (accounts only)
  side        text,                     -- e.g. Ukraine or Russia (accounts only)
  claimed_by  text,                     -- who makes the claim (accounts only)
  body        text not null check (char_length(body) between 1 and 300),
  event_date  date,                     -- timeline entries only
  status      text not null default 'unverified'
              check (status in ('confirmed', 'disputed', 'unverified', 'unknown')),
  source_id   uuid references sources(id) on delete set null,
  created_at  timestamptz not null default now(),
  -- an account must say which point, which side and who claims it
  check (kind <> 'account' or (point is not null and side is not null and claimed_by is not null))
);

-- The one story for Phase 0, so the editor form has something to attach accounts to.
insert into stories (slug, title, summary)
values (
  'russia-ukraine-war',
  'What led to the Russia–Ukraine war',
  'The background, a dated timeline and what each side says, in one place.'
);
