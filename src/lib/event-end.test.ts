import { describe, expect, it } from "vitest";

import { parseEndDate } from "./event-end";

const START = "2027-01-16T14:00:00.000Z"; // 10:00 AM in Puerto Rico

describe("parseEndDate", () => {
  it("reads the admin value as Puerto Rico time", () => {
    expect(parseEndDate("2027-01-16T17:00", START)).toEqual({ value: "2027-01-16T21:00:00.000Z" });
  });

  it("is optional", () => {
    expect(parseEndDate("", START)).toEqual({ value: null });
    expect(parseEndDate(null, START)).toEqual({ value: null });
  });

  it("rejects a value that is not a date", () => {
    expect(parseEndDate("mañana", START)).toEqual({ error: "La hora de cierre no es válida." });
  });

  it("rejects an end that is not after the start", () => {
    const error = { error: "La hora de cierre debe ser después del comienzo." };
    expect(parseEndDate("2027-01-16T10:00", START)).toEqual(error);
    expect(parseEndDate("2027-01-16T09:00", START)).toEqual(error);
  });
});
