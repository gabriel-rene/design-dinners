// Server-only DB access for event feedback. Every function takes `sql` so tests
// can pass their own client.
import type { Sql } from "@/lib/db";

import type { FeedbackInput } from "./validate";

export type FeedbackInvite = {
  eventTitle: string;
  eventDate: string;
  state: "open" | "answered" | "too-early";
};

/** What the link in the feedback email opens. Null: bad token, or the guest had no confirmed seat. */
export async function getFeedbackInvite(sql: Sql, token: string): Promise<FeedbackInvite | null> {
  const rows = (await sql`
    select e.title as "eventTitle", e.event_date as "eventDate",
      case when r.feedback_answered then 'answered'
           when e.event_date > now() then 'too-early'
           else 'open' end as state
    from rsvps r join events e on e.id = r.event_id
    where r.cancel_token = ${token} and r.status = 'confirmed'
  `) as (Omit<FeedbackInvite, "eventDate"> & { eventDate: string | Date })[];
  return rows[0] ? { ...rows[0], eventDate: new Date(rows[0].eventDate).toISOString() } : null;
}

/**
 * Marks the guest as answered and stores the nameless answer in one statement,
 * so a double tap can never save two. False when there was nothing to answer.
 */
export async function saveFeedback(sql: Sql, token: string, input: FeedbackInput): Promise<boolean> {
  const rows = await sql`
    with guest as (
      update rsvps r set feedback_answered = true
      from events e
      where e.id = r.event_id and r.cancel_token = ${token}
        and r.status = 'confirmed' and not r.feedback_answered and e.event_date <= now()
      returning r.event_id
    )
    insert into event_feedback (event_id, attended, rating, liked, improve, next_topic, comments)
    select event_id, ${input.attended}, ${input.rating}::smallint, ${input.liked}, ${input.improve},
      ${input.nextTopic}, ${input.comments}
    from guest
    returning id
  `;
  return rows.length > 0;
}

export type FeedbackReport = { asked: number; answers: FeedbackInput[] };

/** Everything the admin page shows. Ordered by the random id, so the order says nothing about who wrote what. */
export async function getEventFeedback(sql: Sql, eventId: string): Promise<FeedbackReport> {
  const [asked, answers] = await Promise.all([
    sql`select count(*)::int as n from rsvps where event_id = ${eventId} and (feedback_sent_at is not null or feedback_answered)`,
    sql`
      select attended, rating, liked, improve, next_topic as "nextTopic", comments
      from event_feedback where event_id = ${eventId} order by id
    `,
  ]);
  return { asked: (asked as { n: number }[])[0].n, answers: answers as FeedbackInput[] };
}
