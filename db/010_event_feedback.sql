-- Event feedback, asked by email the day after each event.
-- The RSVP only knows THAT the guest answered. The answer stores no name, no
-- guest id and only the day it came in, and the admin never shows who answered.
alter table rsvps add column if not exists feedback_sent_at timestamptz;
alter table rsvps add column if not exists feedback_answered boolean not null default false;

create table if not exists event_feedback (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  attended boolean not null,
  rating smallint check (rating between 1 and 5),
  liked text check (char_length(liked) between 1 and 1000),
  improve text check (char_length(improve) between 1 and 1000),
  next_topic text check (char_length(next_topic) between 1 and 1000),
  comments text check (char_length(comments) between 1 and 1000),
  created_on date not null default (now() at time zone 'America/Puerto_Rico')::date,
  constraint event_feedback_rating_if_attended check (attended = (rating is not null))
);

create index if not exists event_feedback_event_idx on event_feedback (event_id)
