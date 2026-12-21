import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { eventScene } from "@/content/event-scenes";

import Sponsors from "./Sponsors";

describe("Sponsors", () => {
  const sponsors = eventScene("design-dinners-en-la-montana")!.sponsors!;
  const html = renderToStaticMarkup(createElement(Sponsors, { sponsors, titleClass: "", logoClass: "" }));

  it("shows logos only, with no sponsor names as text", () => {
    expect(html.replace(/<[^>]+>/g, "")).toBe("Auspician");
  });

  it("still names each logo for screen readers", () => {
    for (const { name } of sponsors) expect(html).toMatch(new RegExp(`(alt|aria-label)="${name}"`));
  });
});
