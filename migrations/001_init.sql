create table if not exists users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  display_name text not null,
  streak integer not null default 0,
  last_streak_date date,
  created_at timestamptz not null default now()
);

create table if not exists puzzles (
  id text primary key,
  puzzle_date date not null unique
);

create table if not exists questions (
  id text primary key,
  puzzle_id text not null references puzzles (id),
  position integer not null,
  prompt text not null,
  category text not null,
  list_id text,
  closed boolean not null default false,
  wiki_hints text not null default '[]',
  synonyms text not null default '{}',
  unique (puzzle_id, position)
);

create table if not exists entities (
  id text primary key,
  wikipedia_title text not null unique,
  canonical_name text not null,
  category text,
  frequency bigint not null,
  frequency_source text not null,
  frequency_month text,
  points integer not null,
  fetched_at timestamptz not null default now()
);

create table if not exists submissions (
  id text primary key,
  user_id text not null references users (id),
  puzzle_id text not null references puzzles (id),
  puzzle_date date not null,
  submitted_at timestamptz not null default now(),
  total_points integer not null,
  streak_at_submit integer not null,
  counts_for_streak boolean not null,
  share_id text not null unique,
  unique (user_id, puzzle_id)
);

create table if not exists answers (
  id text primary key,
  submission_id text not null references submissions (id),
  question_id text not null references questions (id),
  position integer not null,
  raw_text text not null,
  normalized_text text not null,
  valid boolean not null,
  invalid_reason text,
  canonical_name text,
  wikipedia_title text,
  entity_id text references entities (id),
  frequency bigint,
  frequency_source text,
  points integer not null,
  clover_label text not null
);

create table if not exists judge_cache (
  question_id text not null references questions (id),
  normalized_text text not null,
  result_json text not null,
  created_at timestamptz not null default now(),
  primary key (question_id, normalized_text)
);

create index if not exists answers_submission_idx on answers (submission_id);
create index if not exists submissions_user_date_idx on submissions (user_id, puzzle_date);
create index if not exists submissions_share_idx on submissions (share_id);
