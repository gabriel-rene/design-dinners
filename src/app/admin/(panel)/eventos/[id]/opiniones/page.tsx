import Link from "next/link";
import { notFound } from "next/navigation";

import { secondaryBtn } from "@/components/admin/formStyles";
import { Star } from "@/components/feedback/Stars";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getEventFeedback } from "@/lib/feedback/db";
import { QUESTIONS, summarizeRatings } from "@/lib/feedback/validate";
import { formatArchiveDate } from "@/lib/format";
import { getEventById } from "@/lib/queries";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function OpinionesPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const { asked, answers } = await getEventFeedback(getDb(), event.id);
  const { average, counts } = summarizeRatings(answers.map((answer) => answer.rating));
  const rated = answers.filter((answer) => answer.rating !== null).length;
  const missed = answers.length - rated;
  const comments = QUESTIONS.map(({ key, label }) => ({
    key,
    label,
    texts: answers.map((answer) => answer[key]).filter((text) => text !== null),
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          href="/admin/eventos"
          className="inline-flex min-h-11 items-center text-sm font-medium text-dd-black/65 transition-colors hover:text-dd-red"
        >
          ← Eventos
        </Link>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-dd-red">Opiniones</h1>
            <p className="mt-2 text-[15px] text-dd-black/75">
              {event.title} · {formatArchiveDate(event.event_date)}
            </p>
          </div>
          <Link href={`/admin/eventos/${event.id}/reservas`} className={secondaryBtn}>
            Ver reservas
          </Link>
        </div>
      </div>

      {answers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dd-black/25 px-5 py-8">
          <p className="text-[17px] font-semibold">
            {asked > 0 ? "Nadie ha contestado todavía." : "Todavía no hay opiniones."}
          </p>
          <p className="mt-1 max-w-[60ch] text-[15px] text-dd-black/70">
            {asked > 0
              ? `Le preguntamos a ${plural(asked, "persona", "personas")} por correo.`
              : "El correo sale solo a las 10 AM del día después del evento, a todas las personas confirmadas. Los eventos de antes de esta función no lo reciben."}
          </p>
        </div>
      ) : (
        <>
          <section aria-label="Resumen" className="grid gap-6 rounded-lg border border-dd-black/15 bg-white p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-10 sm:p-6">
            <div>
              {average !== null && (
                <p className="flex items-center gap-2.5 font-display text-[30px] font-bold leading-none">
                  <Star filled size={30} />
                  {average.toLocaleString("es-PR")} de 5
                </p>
              )}
              <p className="mt-2 text-[15px] text-dd-black/75">
                {answers.length} de {plural(asked, "persona contestó", "personas contestaron")}
                {missed > 0 && <span className="block">{plural(missed, "no pudo ir", "no pudieron ir")}</span>}
              </p>
            </div>
            {rated > 0 && (
              <ul aria-label="Estrellas" className="flex max-w-md flex-col gap-1.5 text-sm tabular-nums">
                {counts.map(({ rating, count }) => (
                  <li key={rating} className="grid grid-cols-[2.5rem_minmax(0,1fr)_1.75rem] items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      {rating} <Star filled size={14} />
                      <span className="sr-only">estrellas:</span>
                    </span>
                    <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-dd-black/[0.08]">
                      <span className="block h-full rounded-full bg-dd-red" style={{ width: `${(count / rated) * 100}%` }} />
                    </span>
                    <span className="text-right">{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {comments.map(({ key, label, texts }) => (
            <section key={key} aria-labelledby={`${key}-h`}>
              <h2 id={`${key}-h`} className="font-display text-[22px] font-bold leading-tight">
                {label} <span className="text-dd-brown">{texts.length}</span>
              </h2>
              {texts.length === 0 ? (
                <p className="mt-2 text-[15px] text-dd-black/65">Sin respuestas.</p>
              ) : (
                <ul className="mt-3 divide-y divide-dd-black/10 rounded-lg border border-dd-black/15 bg-white">
                  {texts.map((text, i) => (
                    <li key={i} className="px-5 py-3.5">
                      <p className="max-w-[75ch] whitespace-pre-line text-[15px] leading-relaxed [overflow-wrap:anywhere]">{text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <p className="text-[13px] text-dd-black/65">Las respuestas llegan sin nombre y sin orden, para que la gente conteste con confianza.</p>
        </>
      )}
    </div>
  );
}
