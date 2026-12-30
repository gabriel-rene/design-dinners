// 2026 in review. Source: the committee's "Actividades e Insumo de Design
// Dinners 2026" summary. Every number on /2026 is counted from RECAP_MONTHS,
// so the page cannot drift from the calendar.

export type RecapType = "Taller" | "Conversatorio" | "Panel" | "Cena" | "Recorrido" | "Cineforo";
export type RecapWeekday = "Miércoles" | "Jueves" | "Viernes" | "Sábado";
export type RecapSlot = "Mañana" | "Tarde" | "Noche";
export type RecapPlace = "San Juan" | "Bayamón" | "Virtual";
export type RecapTheme =
  | "Bienestar y comunidad"
  | "Diseño digital y tecnología"
  | "Ciudad, cultura e historia"
  | "Industria creativa y comunicación";
export type RecapFormat = "Manos a la obra" | "Conversación" | "Experiencia";
export type RecapFood = "Refrigerios o entremeses incluidos" | "Consumo por cuenta propia" | "Traer entremeses";

export type RecapMonth = {
  /** Anchor id, also the month name in lower case. */
  id: string;
  month: string;
  short: string;
  day: number;
  weekday: RecapWeekday;
  time: string;
  venue: string;
  type: RecapType;
  title: string;
  blurb: string;
  /** How the people are credited, as one line. */
  credit: string;
  /** The same people, one name each, for the year's roll. */
  people: string[];
  allies: string[];
  slot: RecapSlot;
  place: RecapPlace;
  theme: RecapTheme;
  format: RecapFormat;
  /** false = the event had an entry price. */
  free: boolean;
  food?: RecapFood;
  poster: { src: string; width: number; height: number };
};

const poster = (name: string, width = 360, height = 450) => ({ src: `/2026/${name}.jpg`, width, height });

export const RECAP_MONTHS: RecapMonth[] = [
  {
    id: "enero",
    month: "Enero",
    short: "Ene",
    day: 22,
    weekday: "Jueves",
    time: "7:30 PM",
    venue: "Co-Labora, Santurce",
    type: "Taller",
    title: "Pausas que conectan",
    blurb: "Bienestar, claridad y propósito para comenzar el año. Costo: $30, íntegro para la recurso.",
    credit: "Lic. Yesenia Quiles Matos, psicóloga y fundadora de En Un Paréntesis",
    people: ["Yesenia Quiles Matos"],
    allies: ["En Un Paréntesis", "Co-Labora"],
    slot: "Noche",
    place: "San Juan",
    theme: "Bienestar y comunidad",
    format: "Manos a la obra",
    free: false,
    poster: poster("ene"),
  },
  {
    id: "febrero",
    month: "Febrero",
    short: "Feb",
    day: 25,
    weekday: "Miércoles",
    time: "7:00 – 8:30 PM",
    venue: "Virtual (Zoom)",
    type: "Conversatorio",
    title: "Diseño: de la complejidad a la claridad",
    blurb: "Design Dinners Table Talks.",
    credit: "Sylvia Vaquer en conversación con Dyanis De Jesús",
    people: ["Sylvia Vaquer", "Dyanis De Jesús"],
    allies: ["Puerto Rico Creativo"],
    slot: "Noche",
    place: "Virtual",
    theme: "Diseño digital y tecnología",
    format: "Conversación",
    free: true,
    poster: poster("feb"),
  },
  {
    id: "marzo",
    month: "Marzo",
    short: "Mar",
    day: 27,
    weekday: "Viernes",
    time: "7:00 PM",
    venue: "El Nido, Bayamón",
    type: "Conversatorio",
    title: "La ciudad habitable: el diseño a escala humana",
    blurb: "Nuestro Design Dinner sobre diseño urbano.",
    credit: "David Soto Padín y Félix De Portu Bravo (Ruta Borinquen), junto a Tania M. González Justiniano",
    people: ["David Soto Padín", "Félix De Portu Bravo", "Tania M. González Justiniano"],
    allies: ["Ruta Borinquen", "El Nido"],
    slot: "Noche",
    place: "Bayamón",
    theme: "Ciudad, cultura e historia",
    format: "Conversación",
    free: true,
    poster: poster("mar"),
  },
  {
    id: "abril",
    month: "Abril",
    short: "Abr",
    day: 25,
    weekday: "Sábado",
    time: "10:00 AM – 12:00 PM",
    venue: "Virtual (Google Meet)",
    type: "Taller",
    title: "Taller Huella Digital",
    blurb: "¿Cómo analizar el impacto de nuestros productos digitales?",
    credit: "Rachel Hernández Pumarejo y Naile Vásquez",
    people: ["Rachel Hernández Pumarejo", "Naile Vásquez"],
    allies: ["Comunidad Diseño Ético"],
    slot: "Mañana",
    place: "Virtual",
    theme: "Diseño digital y tecnología",
    format: "Manos a la obra",
    free: true,
    poster: poster("abr"),
  },
  {
    id: "mayo",
    month: "Mayo",
    short: "May",
    day: 30,
    weekday: "Sábado",
    time: "2:00 – 5:00 PM",
    venue: "Engine 4, Bayamón",
    type: "Taller",
    title: "Inteligencia Artificial en Industrias Creativas",
    blurb: "Uno de los temas más pedidos por la comunidad.",
    credit: "Pedro Ortiz, Gabriel Rene y Eliezer Fontanez",
    people: ["Pedro Ortiz", "Gabriel Rene", "Eliezer Fontanez"],
    allies: [],
    slot: "Tarde",
    place: "Bayamón",
    theme: "Diseño digital y tecnología",
    format: "Manos a la obra",
    free: true,
    poster: poster("may"),
  },
  {
    id: "junio",
    month: "Junio",
    short: "Jun",
    day: 11,
    weekday: "Jueves",
    time: "6:30 PM",
    venue: "Museo de Arte de Puerto Rico, Santurce",
    type: "Panel",
    title: "Diseño para la cultura",
    blurb: "El rol del diseño en la creación y difusión de la cultura. Acceso gratis a la colección.",
    credit: "Josué Oquendo, Virgen Rodríguez, Garvin Sierra y Adriana García",
    people: ["Josué Oquendo", "Virgen Rodríguez", "Garvin Sierra", "Adriana García"],
    allies: ["Museo de Arte de Puerto Rico"],
    slot: "Noche",
    place: "San Juan",
    theme: "Ciudad, cultura e historia",
    format: "Conversación",
    free: true,
    poster: poster("jun"),
  },
  {
    id: "julio",
    month: "Julio",
    short: "Jul",
    day: 15,
    weekday: "Miércoles",
    time: "7:00 PM",
    venue: "Casa Emilio, Salón El Chotis",
    type: "Cena",
    title: "Chill & Draw",
    blurb: "Cena y ejercicio sorpresa de dibujo. Límite de 20 personas; cada quien paga su cuenta.",
    credit: "Host: Natasha Motiarte",
    people: ["Natasha Motiarte"],
    allies: ["Casa Emilio"],
    slot: "Noche",
    place: "San Juan",
    theme: "Bienestar y comunidad",
    format: "Manos a la obra",
    free: true,
    food: "Consumo por cuenta propia",
    poster: poster("jul"),
  },
  {
    id: "agosto",
    month: "Agosto",
    short: "Ago",
    day: 29,
    weekday: "Sábado",
    time: "9:45 AM",
    venue: "Matadero, La Perla, San Juan",
    type: "Recorrido",
    title: "Latidos de La Perla: Historia, Lucha y Esperanza",
    blurb: "Recorrido gratis de 2 horas, con refrigerios. Encuentro frente al Tótem, Plaza del Quinto Centenario.",
    credit: "Host: Virgen Rodríguez",
    people: ["Virgen Rodríguez"],
    allies: ["Matadero"],
    slot: "Mañana",
    place: "San Juan",
    theme: "Ciudad, cultura e historia",
    format: "Experiencia",
    free: true,
    food: "Refrigerios o entremeses incluidos",
    poster: poster("ago"),
  },
  {
    id: "septiembre",
    month: "Septiembre",
    short: "Sep",
    day: 17,
    weekday: "Jueves",
    time: "6:00 – 9:00 PM",
    venue: "Casa Sofía, 264 calle Canals, Santurce",
    type: "Cineforo",
    title: "Cineforo: Todo es un Remix",
    blurb: "Proyección del documental de Kirby Ferguson y conversatorio.",
    credit: "Diego Romero y el Comité de Design Dinners",
    people: ["Diego Romero"],
    allies: ["Asterisk"],
    slot: "Noche",
    place: "San Juan",
    theme: "Industria creativa y comunicación",
    format: "Experiencia",
    free: true,
    food: "Traer entremeses",
    poster: poster("sep"),
  },
  {
    id: "octubre",
    month: "Octubre",
    short: "Oct",
    day: 15,
    weekday: "Jueves",
    time: "6:00 PM",
    venue: "Morena Coffee, San Juan",
    type: "Panel",
    title: "Del Diseño al Impacto",
    blurb: "Seis creativos con casos reales. Café y entremeses de cortesía.",
    credit:
      "Waldemar Pérez, Virgen Rodríguez, Héctor Montalvo, Josué Oquendo, Waldemar Lozada y Bolívar Bencosme",
    people: [
      "Waldemar Pérez",
      "Virgen Rodríguez",
      "Héctor Montalvo",
      "Josué Oquendo",
      "Waldemar Lozada",
      "Bolívar Bencosme",
    ],
    allies: ["Encanto Mail Club"],
    slot: "Noche",
    place: "San Juan",
    theme: "Industria creativa y comunicación",
    format: "Conversación",
    free: true,
    food: "Refrigerios o entremeses incluidos",
    poster: poster("oct", 360, 480),
  },
  {
    id: "noviembre",
    month: "Noviembre",
    short: "Nov",
    day: 12,
    weekday: "Jueves",
    time: "6:00 PM",
    venue: "Ágora Colab",
    type: "Conversatorio",
    title: "De Mad Men a la era del MEME",
    blurb:
      "La evolución de la publicidad y cómo sobrevivirla: 40 años de carrera y lo que hubo que desaprender para volver a aprender.",
    credit: "Carlos Rubin",
    people: ["Carlos Rubin"],
    allies: ["Ágora Colab"],
    slot: "Noche",
    place: "San Juan",
    theme: "Industria creativa y comunicación",
    format: "Conversación",
    free: true,
    poster: poster("nov"),
  },
  {
    id: "diciembre",
    month: "Diciembre",
    short: "Dic",
    day: 3,
    weekday: "Jueves",
    time: "6:00 – 7:30 PM",
    venue: "Oasis Café",
    type: "Taller",
    title: "Desahogo Navideño",
    blurb: "Carta a Santa o vision board 2027 para despedir el año en comunidad.",
    credit: "Host: Mariliana Ramírez",
    people: ["Mariliana Ramírez"],
    allies: ["Wild Flower", "Paso Consciente"],
    slot: "Noche",
    place: "San Juan",
    theme: "Bienestar y comunidad",
    format: "Manos a la obra",
    free: true,
    poster: poster("dic", 720, 960),
  },
];

/** First event of 2027: the first one outside the metro area. */
export const RECAP_NEXT = {
  href: "/eventos/design-dinners-en-la-montana",
  title: "Design Dinners en la montaña",
  date: "Sábado 16 de enero",
  place: "Cayey",
  poster: { src: "/events/cayey/poster.jpg", width: 1200, height: 1500 },
};

/** One line of a tally: which of the twelve months it covers. */
export type TallyRow = { label: string; detail?: string; months: boolean[]; count: number };
export type Tally = { title: string; note?: string; rows: TallyRow[] };

function row(label: string, test: (m: RecapMonth) => boolean, detail?: string): TallyRow {
  const months = RECAP_MONTHS.map(test);
  return { label, detail, months, count: months.filter(Boolean).length };
}

function by<K extends keyof RecapMonth>(key: K, values: RecapMonth[K][]): TallyRow[] {
  return values.map((v) => row(String(v), (m) => m[key] === v));
}

export const RECAP_TALLIES: Tally[] = [
  {
    title: "Tipo de evento",
    rows: by("type", ["Taller", "Conversatorio", "Panel", "Cena", "Recorrido", "Cineforo"]),
  },
  {
    title: "Día de la semana",
    note: "El jueves es el día de la mesa: la mitad del año.",
    rows: by("weekday", ["Miércoles", "Jueves", "Viernes", "Sábado"]),
  },
  {
    title: "Horario",
    rows: [
      row("Mañana", (m) => m.slot === "Mañana"),
      row("Tarde", (m) => m.slot === "Tarde"),
      row("Noche", (m) => m.slot === "Noche", "6 PM en adelante"),
    ],
  },
  {
    title: "Dónde",
    rows: [
      row("San Juan", (m) => m.place === "San Juan"),
      row("Bayamón", (m) => m.place === "Bayamón"),
      row("Virtual", (m) => m.place === "Virtual"),
      row("Fuera del área metro", () => false),
    ],
  },
  {
    title: "Temas",
    note: "Agrupación sugerida según cada actividad.",
    rows: by("theme", [
      "Bienestar y comunidad",
      "Diseño digital y tecnología",
      "Ciudad, cultura e historia",
      "Industria creativa y comunicación",
    ]),
  },
  {
    title: "Formato",
    rows: [
      row("Manos a la obra", (m) => m.format === "Manos a la obra", "talleres y cena-dibujo"),
      row("Conversación", (m) => m.format === "Conversación", "conversatorios y paneles"),
      row("Experiencia", (m) => m.format === "Experiencia", "recorrido y cineforo"),
    ],
  },
  {
    title: "Entrada",
    note: "En julio cada quien pagó su cuenta en el restaurante.",
    rows: [row("Sin costo", (m) => m.free), row("Con costo", (m) => !m.free, "$30")],
  },
  {
    title: "Comida",
    rows: by("food", [
      "Refrigerios o entremeses incluidos",
      "Consumo por cuenta propia",
      "Traer entremeses",
    ]),
  },
];

/** Everyone who gave a talk, a workshop or hosted, in order of first appearance. */
export const RECAP_PEOPLE: { name: string; times: number }[] = (() => {
  const seen = new Map<string, number>();
  for (const m of RECAP_MONTHS) for (const p of m.people) seen.set(p, (seen.get(p) ?? 0) + 1);
  return [...seen].map(([name, times]) => ({ name, times }));
})();

export const RECAP_ALLIES: string[] = [...new Set(RECAP_MONTHS.flatMap((m) => m.allies))];
