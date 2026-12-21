// Poster art that turns an event's "Próximo evento" block into a scene. Made by
// hand for one event, so it lives in the repo and not in the admin.

export type EventSponsor = {
  name: string;
  /** `wordmark`: a one-color logo that spells the name. It takes the text color, and the name is not repeated. */
  logo: { src: string; width: number; height: number; wordmark?: boolean };
};

export type EventScene = {
  /** Cut-out landscape, transparent sky. Its bottom edge fades to the event's theme_bg. */
  ridge: { src: string; srcSet: string; width: number; height: number };
  sponsors?: EventSponsor[];
};

/** Keyed by event slug. */
const EVENT_SCENES: Record<string, EventScene> = {
  "design-dinners-en-la-montana": {
    ridge: {
      src: "/events/cayey/ridge-1200.webp",
      srcSet: "/events/cayey/ridge-1200.webp 1200w, /events/cayey/ridge-2340.webp 2340w",
      width: 2340,
      height: 1370,
    },
    sponsors: [
      { name: "Sofrito Tours", logo: { src: "/events/cayey/sofrito-tours.webp", width: 192, height: 320 } },
      {
        name: "Museo de Arte Dr. Pío López Martínez, UPR Cayey",
        logo: { src: "/events/cayey/museo-upr-cayey.webp", width: 316, height: 320 },
      },
      { name: "Tembol", logo: { src: "/events/cayey/tembol.webp", width: 480, height: 160, wordmark: true } },
    ],
  },
};

export function eventScene(slug: string | null | undefined): EventScene | undefined {
  // Own keys only: the slug "constructor" would otherwise find Object's own.
  return slug && Object.hasOwn(EVENT_SCENES, slug) ? EVENT_SCENES[slug] : undefined;
}
