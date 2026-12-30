import Link from "next/link";

import EventCard from "@/components/EventCard";
import { toneAt } from "@/components/BrandImage";
import type { EventWithSpeakers } from "@/lib/types";

/**
 * Cream archive grid. Designed empty state (per spec §7 this section shows an
 * empty state instead of hiding — only Speakers hides when empty).
 */
export default function PastEvents({ past }: { past: EventWithSpeakers[] }) {
  return (
    <section
      id="eventos-pasados"
      aria-labelledby="eventos-pasados-titulo"
      className="py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <h2
          id="eventos-pasados-titulo"
          className="dd-reveal-title font-display text-[clamp(2.5rem,7vw,4.5rem)] font-bold uppercase leading-none text-dd-red"
        >
          Eventos pasados
        </h2>
        <p className="mt-3 text-lg italic text-dd-brown">
          Lo que ya se sirvió.
        </p>
        <p className="mt-4">
          <Link
            href="/2026"
            className="text-[15px] font-bold text-dd-red underline decoration-2 underline-offset-4 transition-colors hover:text-dd-brown focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dd-black"
          >
            Mira todo el 2026, mes por mes →
          </Link>
        </p>

        {past.length > 0 ? (
          <div className="mt-10 grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-4 md:mt-12">
            {past.map((event, i) => (
              <EventCard
                key={event.id}
                event={event}
                variant="past"
                tone={toneAt(i)}
              />
            ))}
          </div>
        ) : (
          <p className="mt-8 max-w-lg text-lg leading-relaxed">
            Todavía no hay platos en el archivo — la primera cena de esta
            temporada está por servirse.
          </p>
        )}
      </div>
    </section>
  );
}
