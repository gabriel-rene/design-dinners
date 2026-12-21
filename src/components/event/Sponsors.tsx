/* eslint-disable @next/next/no-img-element -- small local logos need no optimization */

import type { EventSponsor } from "@/content/event-scenes";

/** "Auspicia" row: the sponsors' logos on one line. Colors come from the parent. */
export default function Sponsors({
  sponsors,
  titleClass,
  logoClass,
  as: Title = "h2",
}: {
  sponsors: EventSponsor[];
  titleClass: string;
  logoClass: string;
  as?: "h2" | "h4";
}) {
  return (
    <section aria-label="Auspiciadores">
      <Title className={titleClass}>{sponsors.length === 1 ? "Auspicia" : "Auspician"}</Title>
      <ul className="mt-3 flex items-center gap-6 sm:gap-8">
        {sponsors.map(({ name, logo }) => (
          <li key={name}>
            {logo.wordmark ? (
              <span
                role="img"
                aria-label={name}
                className="block h-10 bg-current"
                style={{ aspectRatio: `${logo.width} / ${logo.height}`, mask: `url(${logo.src}) center / contain no-repeat` }}
              />
            ) : (
              <img src={logo.src} width={logo.width} height={logo.height} alt={name} loading="lazy" className={`w-auto max-w-none ${logoClass}`} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
