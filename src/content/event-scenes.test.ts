import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { eventScene } from "./event-scenes";

describe("eventScene", () => {
  it("finds the scene of an event that has one", () => {
    expect(eventScene("design-dinners-en-la-montana")?.ridge.src).toBe("/events/cayey/ridge-1200.webp");
  });

  it("lists the Cayey sponsors, with logo files that exist", () => {
    const sponsors = eventScene("design-dinners-en-la-montana")?.sponsors ?? [];
    expect(sponsors.map((s) => s.name)).toEqual(["Sofrito Tours", "Museo de Arte Dr. Pío López Martínez, UPR Cayey", "Tembol"]);
    for (const { logo } of sponsors) if (logo) expect(existsSync(`public${logo.src}`)).toBe(true);
  });

  it("has nothing for other events or a missing slug", () => {
    expect(eventScene("desahogo-navideno")).toBeUndefined();
    expect(eventScene(null)).toBeUndefined();
  });

  it("ignores slugs that match built-in object properties", () => {
    expect(eventScene("constructor")).toBeUndefined();
  });
});
