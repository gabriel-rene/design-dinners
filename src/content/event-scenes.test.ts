import { describe, expect, it } from "vitest";

import { eventScene } from "./event-scenes";

describe("eventScene", () => {
  it("finds the scene of an event that has one", () => {
    expect(eventScene("design-dinners-en-la-montana")?.ridge.src).toBe("/events/cayey/ridge-1200.webp");
  });

  it("has nothing for other events or a missing slug", () => {
    expect(eventScene("desahogo-navideno")).toBeUndefined();
    expect(eventScene(null)).toBeUndefined();
  });

  it("ignores slugs that match built-in object properties", () => {
    expect(eventScene("constructor")).toBeUndefined();
  });
});
