import { parseEventDescription } from "@/lib/event-description";

/**
 * The event's full description. Plain text reads as prose; an ALL-CAPS title
 * over "10:00 a.m. · …" lines becomes a timeline, over "• …" lines a list.
 */
export default function EventDetails({
  description,
  titleClass,
}: {
  description: string;
  titleClass: string;
}) {
  const blocks = parseEventDescription(description);
  const lists = blocks.filter((block) => block.kind === "list");
  const main = blocks.filter((block) => block.kind !== "list");
  const firstText = main.findIndex((block) => block.kind === "text");

  return (
    <>
      {main.map((block, i) =>
        block.kind === "text" ? (
          <section key={i} aria-labelledby={i === firstText ? "about-title" : undefined}>
            {i === firstText && (
              <h2 id="about-title" className={titleClass}>
                De qué se trata
              </h2>
            )}
            <p className={`max-w-[65ch] whitespace-pre-line leading-[1.65] md:text-[17px] ${i === firstText ? "mt-3" : ""}`}>
              {block.text}
            </p>
          </section>
        ) : (
          <section key={i} aria-labelledby={`details-${i}`}>
            <h2 id={`details-${i}`} className={titleClass}>
              {block.title}
            </h2>
            <ol className="mt-5">
              {block.items.map((item, j) => (
                <li
                  key={j}
                  className="group grid grid-cols-[5.75rem_16px_minmax(0,1fr)] gap-x-3 md:grid-cols-[6.5rem_16px_minmax(0,1fr)] md:gap-x-4"
                >
                  <span className="whitespace-nowrap text-right font-display text-[17px] font-bold leading-6 tabular-nums md:text-lg md:leading-6">
                    {item.time}
                  </span>
                  <span aria-hidden className="relative flex justify-center">
                    {/* The road between stops; it starts at the first plate and ends at the last. */}
                    <span className="absolute bottom-0 top-0 w-0.5 bg-dd-black group-first:top-3 group-last:bottom-auto group-last:h-3" />
                    <span className="relative mt-1 size-4 rounded-full border-2 border-dd-black bg-[#FFF8EE] group-first:bg-dd-yellow group-last:bg-dd-yellow" />
                  </span>
                  <span className="pb-5 leading-6 group-last:pb-0 md:text-[17px]">{item.text}</span>
                </li>
              ))}
            </ol>
          </section>
        ),
      )}
      {lists.length > 0 && (
        <div className="grid gap-x-10 gap-y-9 lg:grid-cols-2">
          {lists.map((block, i) => (
            <section key={i} aria-labelledby={`list-${i}`}>
              <h2 id={`list-${i}`} className={titleClass}>
                {block.title}
              </h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-normal marker:text-dd-red">
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
