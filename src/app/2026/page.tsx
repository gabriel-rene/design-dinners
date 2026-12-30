import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import About from "@/components/landing/About";
import s from "@/components/recap/recap.module.css";
import SiteHeader from "@/components/SiteHeader";
import {
  RECAP_ALLIES,
  RECAP_MONTHS,
  RECAP_NEXT,
  RECAP_PEOPLE,
  RECAP_TALLIES,
  type TallyRow,
} from "@/content/recap-2026";
import { JOIN_PATH } from "@/lib/community";

const TITLE = "2026 en Design Dinners: doce meses, doce mesas";
const DESCRIPTION =
  "El año de Design Dinners, mes por mes: 12 eventos, 23 recursos, panelistas y hosts, y 14 aliados.";

export const metadata: Metadata = {
  title: `${TITLE} — Design Dinners`,
  description: DESCRIPTION,
  openGraph: {
    title: "Doce meses, doce mesas",
    description: DESCRIPTION,
    images: [{ url: "/2026/og.jpg", width: 1200, height: 630 }],
  },
};

const HEADLINE = [
  ["Doce", "meses,"],
  ["doce", "mesas."],
];

/** Rest tilt of each poster in the hero hand, January to December. */
const FAN_TILT = [-4, 3, -2, 5, -3, 2, -5, 3, -2, 4, -3, 2];

const H2 = "dd-reveal-title font-display text-[clamp(2.5rem,7vw,4.5rem)] font-bold uppercase leading-none";

function joinNames(names: string[]): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} y ${names.at(-1)}`;
}

/** What a screen reader hears for a tally line, after its label. */
function tallyText(row: TallyRow): string {
  if (row.count === 0) return ": ningún evento";
  const months = RECAP_MONTHS.filter((_, i) => row.months[i]).map((m) => m.month.toLowerCase());
  return `: ${row.count} ${row.count === 1 ? "evento" : "eventos"} (${joinNames(months)})`;
}

export default function Recap2026Page() {
  return (
    <main className={`flex-1 ${s.page}`}>
      <section aria-labelledby="recap-titulo" className="overflow-x-clip border-b-2 border-dd-black bg-dd-red text-white">
        <SiteHeader whatsappUrl={JOIN_PATH} tone="dark" linkLogo />
        <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-12 md:px-8 md:pb-16 md:pt-16">
          <h1
            id="recap-titulo"
            className="font-display text-[clamp(2.9rem,11vw,6rem)] font-bold uppercase leading-[0.92] tracking-[-0.01em] text-dd-cream"
          >
            {HEADLINE.map((line, li) => (
              <span key={li} className="block">
                {line.map((word, wi) => (
                  <span key={word}>
                    <span className="dd-word">
                      <span style={{ "--i": li * 2 + wi } as React.CSSProperties}>{word}</span>
                    </span>{" "}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="dd-rise mt-6 max-w-[56ch] text-lg leading-relaxed [--dd-rise-delay:420ms] md:text-xl">
            En 2026 el diseño se sentó a cenar todos los meses. Fueron <strong>12 eventos</strong> con{" "}
            <strong>23 recursos, panelistas y hosts</strong> y <strong>14 aliados</strong>: talleres,
            conversatorios, paneles, una cena, un recorrido y un cineforo.
          </p>

          <ol className={`${s.fan} mt-10 md:mt-14`} aria-label="Los doce eventos de 2026">
            {RECAP_MONTHS.map((m, i) => (
              <li key={m.id}>
                <a href={`#${m.id}`} className={s.fanLink} aria-label={`${m.month}: ${m.title}`}>
                  <span
                    className={s.fanCard}
                    style={{ "--r": `${FAN_TILT[i]}deg`, "--i": i } as React.CSSProperties}
                  >
                    <Image
                      src={m.poster.src}
                      alt=""
                      width={m.poster.width}
                      height={m.poster.height}
                      sizes="(max-width: 767px) 136px, 164px"
                      loading="eager"
                    />
                  </span>
                  <span className={s.fanTab} aria-hidden>
                    {m.short}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="meses-titulo" className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="meses-titulo" className={`${H2} text-dd-red`}>
            Mes por mes
          </h2>
          <p className="mt-3 text-lg italic text-dd-brown">Lo que se sirvió en 2026.</p>

          <ol className="mt-10 md:mt-14">
            {RECAP_MONTHS.map((m, i) => (
              <li key={m.id} id={m.id} className={s.month}>
                <time
                  dateTime={`2026-${String(i + 1).padStart(2, "0")}-${String(m.day).padStart(2, "0")}`}
                  className={`${s.date} flex flex-col font-display font-bold uppercase`}
                >
                  <span className="text-lg tracking-wide text-dd-red md:text-xl">{m.month}</span>
                  <span className="text-[clamp(4.25rem,9vw,6rem)] leading-[0.9] tracking-[-0.02em] text-dd-red">
                    {m.day}
                  </span>
                  <span className="mt-1 text-sm tracking-wide text-dd-brown">{m.weekday}</span>
                </time>

                <div className={s.body}>
                  <h3 className="font-display text-[clamp(1.6rem,3.4vw,2.4rem)] font-bold uppercase leading-[1.03]">
                    {m.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] font-bold uppercase leading-snug tracking-wide text-dd-brown md:text-sm">
                    {m.type} <span aria-hidden>·</span> {m.time} <span aria-hidden>·</span> {m.venue}
                  </p>
                  <p className="mt-4 max-w-[58ch] text-lg leading-relaxed">{m.blurb}</p>
                  <p className="mt-3 max-w-[58ch] font-semibold leading-relaxed">{m.credit}</p>
                  {m.allies.length > 0 && (
                    <p className="mt-1 max-w-[58ch] italic leading-relaxed text-dd-brown">
                      Alianza: {joinNames(m.allies)}
                    </p>
                  )}
                </div>

                <div className={`${s.poster} dd-reveal-plate`}>
                  <Image
                    src={m.poster.src}
                    alt={`Afiche de ${m.title}`}
                    width={m.poster.width}
                    height={m.poster.height}
                    sizes="(max-width: 767px) 108px, 180px"
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="cuenta-titulo" className="border-y-2 border-dd-black bg-dd-yellow py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="cuenta-titulo" className={H2}>
            La cuenta del año
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed">
            Cada línea tiene doce platos, uno por mes. Un plato lleno es un evento.
          </p>

          <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-2">
            {RECAP_TALLIES.map((t) => (
              <section key={t.title} className={s.tally} aria-label={t.title}>
                <div className={s.head}>
                  <h3 className={`${s.label} font-display text-2xl font-bold uppercase`}>{t.title}</h3>
                  <span className={s.plates} aria-hidden>
                    {RECAP_MONTHS.map((m) => (
                      <b key={m.id}>{m.month[0]}</b>
                    ))}
                  </span>
                </div>
                <ul>
                  {t.rows.map((r) => (
                    <li key={r.label} className={s.row}>
                      <span className={s.label}>
                        {r.label}
                        <span className="sr-only">{tallyText(r)}</span>
                        {r.detail && <small>{r.detail}</small>}
                      </span>
                      <span className={s.plates} aria-hidden>
                        {r.months.map((on, i) => (
                          <i key={i} data-on={on || undefined} />
                        ))}
                      </span>
                      <span className={s.count} aria-hidden>
                        {r.count}
                      </span>
                    </li>
                  ))}
                </ul>
                {t.note && <p className="mt-3 text-[15px] italic leading-snug">{t.note}</p>}
              </section>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="gente-titulo" className="bg-dd-black py-16 text-dd-cream md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="gente-titulo" className={`${H2} text-dd-yellow`}>
            Quienes pusieron la mesa
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-white">
            {RECAP_PEOPLE.length} personas dieron un taller, se sentaron en un panel o recibieron a la
            comunidad este año. Gracias.
          </p>
          <ul className={`${s.names} mt-10 md:mt-12`}>
            {RECAP_PEOPLE.map((p) => (
              <li key={p.name}>
                {p.name}
                {p.times > 1 && (
                  <span className={s.times}>
                    <span aria-hidden>×{p.times}</span>
                    <span className="sr-only"> ({p.times} eventos)</span>
                  </span>
                )}
              </li>
            ))}
            <li>y el Comité de Design Dinners</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="aliados-titulo" className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="aliados-titulo" className={`${H2} text-dd-red`}>
            Aliados del año
          </h2>
          <p className="mt-3 text-lg italic text-dd-brown">
            {RECAP_ALLIES.length} espacios y organizaciones que se sumaron a la mesa.
          </p>
          <ul className={`${s.allies} mt-10 md:mt-12`}>
            {RECAP_ALLIES.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="sigue-titulo" className="border-t-2 border-dd-black bg-dd-red py-16 text-white md:py-24">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 md:px-8">
          <div>
            <h2 id="sigue-titulo" className={`${H2} max-w-[14ch] text-dd-cream`}>
              2027 empieza en la montaña
            </h2>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed md:text-xl">
              En 2026 ningún evento salió del área metro. El primero de 2027 sí: el sábado 16 de enero nos
              vamos a Cayey con {RECAP_NEXT.title}.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href={RECAP_NEXT.href}
                className="rounded-full border-2 border-dd-black bg-dd-cream px-8 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-dd-black dd-btn focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dd-yellow"
              >
                Ver el evento
              </Link>
              <a
                href={JOIN_PATH}
                className="text-[15px] font-bold uppercase tracking-wide underline decoration-dd-yellow decoration-2 underline-offset-4 transition-colors hover:text-dd-yellow focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dd-yellow"
              >
                Únete al WhatsApp
              </a>
            </div>
          </div>
          <Link
            href={RECAP_NEXT.href}
            className={`${s.next} dd-reveal-plate focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-dd-yellow`}
          >
            <Image
              src={RECAP_NEXT.poster.src}
              alt={`Afiche de ${RECAP_NEXT.title}, ${RECAP_NEXT.date.toLowerCase()} en ${RECAP_NEXT.place}`}
              width={RECAP_NEXT.poster.width}
              height={RECAP_NEXT.poster.height}
              sizes="(max-width: 767px) 240px, 300px"
            />
          </Link>
        </div>
      </section>

      <About whatsappUrl={JOIN_PATH} />
    </main>
  );
}
