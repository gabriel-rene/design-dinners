import { describe, expect, it } from "vitest";

import { parseFeedback, summarizeRatings } from "./validate";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

describe("parseFeedback", () => {
  it("needs only the stars when the guest went", () => {
    expect(parseFeedback(form({ attended: "si", rating: "4" }))).toEqual({
      ok: true,
      value: { attended: true, rating: 4, liked: null, improve: null, nextTopic: null, comments: null },
    });
  });

  it("keeps answers trimmed, with their line breaks", () => {
    const result = parseFeedback(form({ attended: "si", rating: "5", liked: "  La mesa\r\nLa gente \0", comments: "   " }));
    expect(result.ok && result.value).toMatchObject({ liked: "La mesa\nLa gente", comments: null });
  });

  it("drops the rating and the about-the-event answers when the guest did not go", () => {
    const result = parseFeedback(form({ attended: "no", rating: "1", liked: "x", improve: "y", nextTopic: "Color" }));
    expect(result.ok && result.value).toEqual({
      attended: false, rating: null, liked: null, improve: null, nextTopic: "Color", comments: null,
    });
  });

  it.each(["", "0", "6", "4.5", "abc"])("refuses the rating %j", (rating) => {
    const result = parseFeedback(form({ attended: "si", rating }));
    expect(!result.ok && result.errors.rating).toBe("Elige de 1 a 5 estrellas.");
  });

  it("asks whether they went first, and does not ask for stars yet", () => {
    const result = parseFeedback(form({}));
    expect(!result.ok && result.errors).toEqual({ attended: "Dinos si fuiste." });
  });

  it("counts letters like the database does: 1000 emoji fit, 1001 do not", () => {
    expect(parseFeedback(form({ attended: "si", rating: "5", comments: "🍟".repeat(1000) })).ok).toBe(true);
    const long = parseFeedback(form({ attended: "si", rating: "5", comments: "🍟".repeat(1001) }));
    expect(!long.ok && long.errors.comments).toBe("Usa 1000 letras o menos.");
  });
});

describe("summarizeRatings", () => {
  it("averages to one decimal and ignores people who did not go", () => {
    const { average, counts } = summarizeRatings([5, 4, 4, null]);
    expect(average).toBe(4.3);
    expect(counts).toEqual([
      { rating: 5, count: 1 }, { rating: 4, count: 2 }, { rating: 3, count: 0 }, { rating: 2, count: 0 }, { rating: 1, count: 0 },
    ]);
  });
  it("has no average without ratings", () => {
    expect(summarizeRatings([null]).average).toBeNull();
  });
});
