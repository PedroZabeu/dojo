-- Dojo progress. Exercises are not stored: generators live in js/courses/ and draw new numbers each time.

create table if not exists users (
  id    text primary key,
  name  text not null,
  look  text not null default '{}'          -- avatar: gender, skin, hair, style (jsonb in Postgres)
);

-- one row per course save key (the key carries the course version, e.g. dojo-bayes-m4-v1)
create table if not exists course_state (
  user_id     text references users,
  course_key  text,
  points      int not null default 0,        -- XP earned in the course
  updated_at  timestamp default current_timestamp,
  primary key (user_id, course_key)
);

create table if not exists belt_progress (
  user_id      text references users,
  course_key   text,
  belt_id      text,                         -- white … black
  base_streak  int  not null default 0,      -- correct in a row without R
  base_done    bool not null default false,
  r_streak     int  not null default 0,      -- correct in a row with R
  r_done       bool not null default false,
  att          int  not null default 0,      -- attempts
  cor          int  not null default 0,      -- correct answers
  earned       bool not null default false,
  stripe       bool not null default false,  -- optional stripe challenge cleared
  primary key (user_id, course_key, belt_id)
);

-- event log: one row per answer
create table if not exists attempts (
  id           integer primary key,          -- bigserial in Postgres
  user_id      text references users,
  course_id    text,                         -- 'ch4', 'p01'
  belt_id      text,
  track        text,                         -- 'base' | 'r'
  gen_id       text,                         -- course.belt.track.hash of the generator source
  level        int,                          -- 1, 2, 3
  correct      bool,
  hint_used    bool,
  exam         bool,                         -- answered inside a test-out, stripe challenge or grading
  answered_at  timestamp default current_timestamp
);
create index if not exists attempts_gen on attempts (gen_id);
