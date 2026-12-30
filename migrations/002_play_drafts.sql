create table if not exists play_drafts (
  user_id text not null references users (id),
  puzzle_id text not null references puzzles (id),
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
  clover_label text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create index if not exists play_drafts_user_puzzle_idx on play_drafts (user_id, puzzle_id);
