import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { RECAP_ALLIES, RECAP_MONTHS, RECAP_PEOPLE, RECAP_TALLIES } from "./recap-2026";

/** The totals printed on the committee's 2026 summary. */
const counts = (title: string) =>
  Object.fromEntries(RECAP_TALLIES.find((t) => t.title === title)!.rows.map((r) => [r.label, r.count]));

describe("2026 recap", () => {
  it("has one event per month", () => {
    expect(RECAP_MONTHS).toHaveLength(12);
    expect(new Set(RECAP_MONTHS.map((m) => m.id)).size).toBe(12);
  });

  it("counts 23 people and 14 allies", () => {
    expect(RECAP_PEOPLE).toHaveLength(23);
    expect(RECAP_ALLIES).toHaveLength(14);
    expect(RECAP_PEOPLE.find((p) => p.name === "Virgen Rodríguez")?.times).toBe(3);
    expect(RECAP_PEOPLE.find((p) => p.name === "Josué Oquendo")?.times).toBe(2);
  });

  it("matches the summary's tallies", () => {
    expect(counts("Tipo de evento")).toEqual({
      Taller: 4,
      Conversatorio: 3,
      Panel: 2,
      Cena: 1,
      Recorrido: 1,
      Cineforo: 1,
    });
    expect(counts("Día de la semana")).toEqual({ Miércoles: 2, Jueves: 6, Viernes: 1, Sábado: 3 });
    expect(counts("Horario")).toEqual({ Mañana: 2, Tarde: 1, Noche: 9 });
    expect(counts("Dónde")).toEqual({ "San Juan": 8, Bayamón: 2, Virtual: 2, "Fuera del área metro": 0 });
    expect(counts("Temas")).toEqual({
      "Bienestar y comunidad": 3,
      "Diseño digital y tecnología": 3,
      "Ciudad, cultura e historia": 3,
      "Industria creativa y comunicación": 3,
    });
    expect(counts("Formato")).toEqual({ "Manos a la obra": 5, Conversación: 5, Experiencia: 2 });
    expect(counts("Entrada")).toEqual({ "Sin costo": 11, "Con costo": 1 });
    expect(counts("Comida")).toEqual({
      "Refrigerios o entremeses incluidos": 2,
      "Consumo por cuenta propia": 1,
      "Traer entremeses": 1,
    });
  });

  it("ships a poster for every month", () => {
    for (const m of RECAP_MONTHS) {
      const file = fileURLToPath(new URL(`../../public${m.poster.src}`, import.meta.url));
      expect(existsSync(file), m.poster.src).toBe(true);
    }
  });
});
