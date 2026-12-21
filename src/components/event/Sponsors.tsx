/* eslint-disable @next/next/no-img-element -- small local logos need no optimization */

import type { EventSponsor } from "@/content/event-scenes";

/** "Auspicia" row: each sponsor's logo with its name. Colors come from the parent. */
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
      <ul className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-4">
        {sponsors.map(({ name, logo }) => (
          <li key={name} className="flex items-center gap-3">
            {logo.wordmark ? (
              <span
                role="img"
                aria-label={name}
                className="block h-10 bg-current"
                style={{ aspectRatio: `${logo.width} / ${logo.height}`, mask: `url(${logo.src}) center / contain no-repeat` }}
              />
            ) : (
              <>
                <img src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" className={`w-auto shrink-0 ${logoClass}`} />
                <span className="max-w-[13rem] text-pretty font-bold leading-snug">{name}</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
