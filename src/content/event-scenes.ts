// Poster art that turns an event's "Próximo evento" block into a scene. Made by
// hand for one event, so it lives in the repo and not in the admin.

export type EventSponsor = {
  name: string;
  logo: { src: string; width: number; height: number };
};

export type EventScene = {
  /** Cut-out landscape, transparent sky. Its bottom edge fades to the event's theme_bg. */
  ridge: { src: string; srcSet: string; width: number; height: number };
  /** The logos at the bottom of the poster. */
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
    ],
  },
};

export function eventScene(slug: string | null | undefined): EventScene | undefined {
  // Own keys only: the slug "constructor" would otherwise find Object's own.
  return slug && Object.hasOwn(EVENT_SCENES, slug) ? EVENT_SCENES[slug] : undefined;
}
