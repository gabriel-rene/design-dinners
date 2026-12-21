// "Liberar mi puesto": opened from the link in every RSVP email. Showing this
// page never changes anything (email scanners open links on their own); only
// the button's server action cancels.
import type { Metadata } from "next";

import { GuestCard, GuestNotice } from "@/components/event/GuestCard";
import { getDb, hasDatabaseConfig } from "@/lib/db";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { isUuid } from "@/lib/rsvp";
import { getRsvpByCancelToken } from "@/lib/rsvp-db";
import { eventPath } from "@/lib/slug";

import CancelForm from "./CancelForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liberar mi puesto — Design Dinners",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ token: string }> };

function hasStarted(isoDate: string): boolean {
  return new Date(isoDate).getTime() < Date.now();
}

export default async function CancelPage({ params }: Props) {
  const { token } = await params;
  const rsvp = hasDatabaseConfig && isUuid(token) ? await getRsvpByCancelToken(getDb(), token) : null;

  if (!rsvp) {
    return <GuestNotice title="Este enlace no es válido" body="Revisa que copiaste el enlace completo del correo." />;
  }
  if (rsvp.status === "cancelled") {
    return <GuestNotice title="Listo, liberaste tu puesto" body="Gracias por avisar. Tu reserva ya no está activa." />;
  }
  if (hasStarted(rsvp.eventDate)) {
    return <GuestNotice title="Este evento ya pasó" body="Ya no hace falta liberar este puesto." />;
  }

  const waitlist = rsvp.status === "waitlist";
  const firstName = rsvp.name.split(" ")[0];

  return (
    <GuestCard>
      <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-dd-brown">
        {waitlist ? "Lista de espera" : "Tu reserva"}
      </p>
      <h1 className="mt-2 font-display text-[clamp(1.75rem,7vw,2.25rem)] font-bold uppercase leading-[0.95] [overflow-wrap:anywhere]">
        {waitlist ? `¿Quieres salir de la fila, ${firstName}?` : `¿No vas a poder llegar, ${firstName}?`}
      </h1>
      <dl className="mt-5 flex flex-col gap-3 text-[15px]">
        <div>
          <dt className="text-[12px] font-bold uppercase tracking-[0.06em] text-dd-brown">Evento</dt>
          <dd className="mt-0.5 font-semibold">{rsvp.eventTitle}</dd>
        </div>
        <div>
          <dt className="text-[12px] font-bold uppercase tracking-[0.06em] text-dd-brown">Cuándo</dt>
          <dd className="mt-0.5 font-semibold first-letter:uppercase">
            {formatEventDate(rsvp.eventDate)} · {formatEventTime(rsvp.eventDate)}
          </dd>
        </div>
        {rsvp.location && (
          <div>
            <dt className="text-[12px] font-bold uppercase tracking-[0.06em] text-dd-brown">Dónde</dt>
            <dd className="mt-0.5 font-semibold">{rsvp.location}</dd>
          </div>
        )}
      </dl>
      {!waitlist && (
        <p className="mt-5 leading-relaxed">
          Si liberas tu puesto, se lo damos a la próxima persona en la lista de espera.
        </p>
      )}
      <CancelForm token={token} eventHref={eventPath({ id: rsvp.eventId, slug: rsvp.eventSlug })} waitlist={waitlist} />
    </GuestCard>
  );
}
