import { describe, expect, it } from "vitest";

import { eventSummary, parseEventDescription } from "./event-description";

const ROADTRIP = [
  "¡Salgamos del estudio!",
  "",
  "Acompáñanos en un roadtrip creativo por Cayey.",
  "",
  "ITINERARIO",
  "10:00 a.m. · Encuentro",
  "1:40 p.m. · Museo de Arte, UPR Cayey: presentación",
  "",
  "LO QUE DEBES SABER",
  "• Lleva abrigo.",
  "• Llega puntual: la salida es a las 10:30 a.m.",
].join("\r\n");

describe("parseEventDescription", () => {
  it("splits the intro from the schedule and the lists", () => {
    expect(parseEventDescription(ROADTRIP)).toEqual([
      { kind: "text", text: "¡Salgamos del estudio!\n\nAcompáñanos en un roadtrip creativo por Cayey." },
      {
        kind: "schedule",
        title: "ITINERARIO",
        items: [
          { time: "10:00 a.m.", text: "Encuentro" },
          { time: "1:40 p.m.", text: "Museo de Arte, UPR Cayey: presentación" },
        ],
      },
      {
        kind: "list",
        title: "LO QUE DEBES SABER",
        items: ["Lleva abrigo.", "Llega puntual: la salida es a las 10:30 a.m."],
      },
    ]);
  });

  it("keeps plain text as one block, even with capitals or a time range", () => {
    const text = "Se unen para presentar:\nDEL DISEÑO AL IMPACTO\nArtistas y diseñadores.\n\n6:00 p.m. – 7:30 p.m.";
    expect(parseEventDescription(text)).toEqual([{ kind: "text", text }]);
  });

  it("keeps text that comes after a list", () => {
    expect(parseEventDescription("TRAE\n• Lápiz\n\nTe esperamos.")).toEqual([
      { kind: "list", title: "TRAE", items: ["Lápiz"] },
      { kind: "text", text: "Te esperamos." },
    ]);
  });
});

describe("eventSummary", () => {
  it("returns a short description untouched, line breaks included", () => {
    expect(eventSummary("Una mesa.\n\nBuena comida.")).toEqual({ text: "Una mesa.\n\nBuena comida.", trimmed: false });
  });

  it("drops the schedule and the lists", () => {
    expect(eventSummary(ROADTRIP)).toEqual({
      text: "¡Salgamos del estudio!\n\nAcompáñanos en un roadtrip creativo por Cayey.",
      trimmed: true,
    });
  });

  it("stops at the last whole sentence that fits", () => {
    expect(eventSummary("Uno dos tres. Cuatro cinco seis. Siete ocho nueve.", 35)).toEqual({
      text: "Uno dos tres. Cuatro cinco seis.",
      trimmed: true,
    });
  });

  it("cuts a single long sentence at a word", () => {
    expect(eventSummary("Una frase larga que nunca termina", 16)).toEqual({ text: "Una frase larga…", trimmed: true });
  });
});
