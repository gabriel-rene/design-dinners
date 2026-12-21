// Pure rules for the event feedback form: the client form and the server action
// both import this file, so their checks can never drift apart.

export const MAX_ANSWER = 1000;
export const RATINGS = [1, 2, 3, 4, 5] as const;
export const RATING_LABEL: Record<(typeof RATINGS)[number], string> = {
  1: "Malo",
  2: "Regular",
  3: "Bien",
  4: "Muy bueno",
  5: "Buenísimo",
};

/** The open questions, in form order. All optional. `ifAttended` ones only make sense for people who went. */
export const QUESTIONS = [
  { key: "liked", label: "¿Qué te gustó?", ifAttended: true },
  { key: "improve", label: "¿Qué podemos mejorar?", ifAttended: true },
  { key: "nextTopic", label: "¿Qué tema quieres para la próxima?", ifAttended: false },
  { key: "comments", label: "Otros comentarios", ifAttended: false },
] as const;
export type QuestionKey = (typeof QUESTIONS)[number]["key"];

export type FeedbackInput = { attended: boolean; rating: number | null } & Record<QuestionKey, string | null>;
export type FeedbackErrors = Partial<Record<"attended" | "rating" | QuestionKey, string>>;

export function parseFeedback(
  fd: FormData,
): { ok: true; value: FeedbackInput } | { ok: false; errors: FeedbackErrors } {
  const errors: FeedbackErrors = {};
  const went = fd.get("attended");
  const attended = went === "si";
  if (went !== "si" && went !== "no") errors.attended = "Dinos si fuiste.";

  const stars = String(fd.get("rating") ?? "");
  if (attended && !/^[1-5]$/.test(stars)) errors.rating = "Elige de 1 a 5 estrellas.";

  const answers = {} as Record<QuestionKey, string | null>;
  for (const { key, ifAttended } of QUESTIONS) {
    // Browsers send textarea newlines as CRLF. NUL is not storable in Postgres text.
    const text = String(fd.get(key) ?? "").replace(/\r\n?/g, "\n").replaceAll("\0", "").trim();
    if (ifAttended && !attended) answers[key] = null;
    else if ([...text].length > MAX_ANSWER) errors[key] = `Usa ${MAX_ANSWER} letras o menos.`;
    else answers[key] = text || null;
  }

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value: { attended, rating: attended ? Number(stars) : null, ...answers } };
}

export type RatingSummary = { average: number | null; counts: { rating: number; count: number }[] };

/** Average (one decimal) and how many gave each rating, 5 first. People who did not go have no rating. */
export function summarizeRatings(ratings: (number | null)[]): RatingSummary {
  const given = ratings.filter((rating) => rating !== null);
  return {
    average: given.length === 0 ? null : Math.round((given.reduce((sum, n) => sum + n, 0) / given.length) * 10) / 10,
    counts: [...RATINGS].reverse().map((rating) => ({ rating, count: given.filter((n) => n === rating).length })),
  };
}
