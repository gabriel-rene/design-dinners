-- When the event ends, for the calendar file (.ics). Null = 2 hours after the start.
alter table events add column if not exists end_date timestamptz
