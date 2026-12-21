import { randomUUID } from "node:crypto";

import { neon } from "@neondatabase/serverless";
import { afterAll, describe, expect, it } from "vitest";

import { getEventFeedback, getFeedbackInvite, saveFeedback } from "./db";
import type { FeedbackInput } from "./validate";

const url = process.env.DATABASE_URL;
const stamp = `FEEDBACKTEST-${Date.now()}`;
const HOUR = 36e5;

describe.skipIf(!url)("feedback db (needs DATABASE_URL)", () => {
  const sql = neon(url ?? "postgres://skipped:skipped@localhost/skipped");
  const good: FeedbackInput = {
    attended: true, rating: 5, liked: "La gente", improve: null, nextTopic: "Color", comments: null,
  };

  async function guest(opts: { startsIn?: number; status?: string } = {}) {
    const date = new Date(Date.now() + (opts.startsIn ?? -24 * HOUR)).toISOString();
    const [event] = await sql`insert into events (title, event_date) values (${`${stamp} cena`}, ${date}) returning id`;
    const [rsvp] = await sql`
      insert into rsvps (event_id, name, email, status, feedback_sent_at)
      values (${event.id}, 'Ana Prueba', 'ana@ejemplo.com', ${opts.status ?? "confirmed"}, now())
      returning cancel_token::text as token
    `;
    return { eventId: event.id as string, token: rsvp.token as string };
  }

  afterAll(async () => {
    await sql`delete from events where title like ${`${stamp}%`}`;
  });

  it("saves one nameless answer, once, even with two taps at the same time", async () => {
    const { eventId, token } = await guest();
    expect((await getFeedbackInvite(sql, token))?.state).toBe("open");
    const taps = await Promise.all([saveFeedback(sql, token, good), saveFeedback(sql, token, good)]);
    expect(taps.sort()).toEqual([false, true]);
    expect((await getFeedbackInvite(sql, token))?.state).toBe("answered");
    expect(await getEventFeedback(sql, eventId)).toEqual({ asked: 1, answers: [good] });

    const [row] = await sql`select * from event_feedback where event_id = ${eventId}`;
    expect(Object.keys(row).sort()).toEqual([
      "attended", "comments", "created_on", "event_id", "id", "improve", "liked", "next_topic", "rating",
    ]);
  });

  it("stores a guest who did not go, without a rating", async () => {
    const { eventId, token } = await guest();
    const input = { ...good, attended: false, rating: null, liked: null };
    expect(await saveFeedback(sql, token, input)).toBe(true);
    expect((await getEventFeedback(sql, eventId)).answers).toEqual([input]);
  });

  it("refuses cancelled and waitlisted guests, unknown links and events that have not started", async () => {
    for (const status of ["cancelled", "waitlist"]) {
      const { token } = await guest({ status });
      expect(await getFeedbackInvite(sql, token)).toBeNull();
      expect(await saveFeedback(sql, token, good)).toBe(false);
    }
    expect(await getFeedbackInvite(sql, randomUUID())).toBeNull();
    const early = await guest({ startsIn: HOUR });
    expect((await getFeedbackInvite(sql, early.token))?.state).toBe("too-early");
    expect(await saveFeedback(sql, early.token, good)).toBe(false);
  });
});
