"use server";

import { dbErrorSummary, getDb, hasDatabaseConfig } from "@/lib/db";
import { getFeedbackInvite, saveFeedback } from "@/lib/feedback/db";
import { parseFeedback, type FeedbackErrors } from "@/lib/feedback/validate";
import { isUuid } from "@/lib/rsvp";

export type FeedbackResult =
  | { status: "done" | "answered" | "invalid" | "error" }
  | { status: "fields"; errors: FeedbackErrors };

export async function submitFeedback(token: string, formData: FormData): Promise<FeedbackResult> {
  if (!hasDatabaseConfig || typeof token !== "string" || !isUuid(token)) return { status: "invalid" };
  const parsed = parseFeedback(formData);
  if (!parsed.ok) return { status: "fields", errors: parsed.errors };
  try {
    const sql = getDb();
    if (await saveFeedback(sql, token, parsed.value)) return { status: "done" };
    const invite = await getFeedbackInvite(sql, token);
    return { status: invite?.state === "answered" ? "answered" : "invalid" };
  } catch (error) {
    // Code + message only: the failing row would carry the guest's words.
    console.error("submitFeedback failed", dbErrorSummary(error));
    return { status: "error" };
  }
}
