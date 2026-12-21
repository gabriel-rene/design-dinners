// "Dar mi opinión": opened from the email sent the day after an event. Showing
// this page never changes anything; only the form's server action saves.
import type { Metadata } from "next";

import { GuestCard, GuestNotice } from "@/components/event/GuestCard";
import FeedbackForm from "@/components/feedback/FeedbackForm";
import { getDb, hasDatabaseConfig } from "@/lib/db";
import { getFeedbackInvite } from "@/lib/feedback/db";
import { formatEventDate } from "@/lib/format";
import { isUuid } from "@/lib/rsvp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dar mi opinión — Design Dinners",
  robots: { index: false, follow: false },
};

export default async function OpinionPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = hasDatabaseConfig && isUuid(token) ? await getFeedbackInvite(getDb(), token) : null;

  if (!invite) {
    return <GuestNotice title="Este enlace no es válido" body="Revisa que copiaste el enlace completo del correo." />;
  }
  if (invite.state === "answered") {
    return <GuestNotice title="Ya nos diste tu opinión" body="¡Gracias! La leemos antes de planificar el próximo evento." />;
  }
  if (invite.state === "too-early") {
    return <GuestNotice title="Todavía no" body="Este evento no ha empezado. Guarda el enlace y vuelve después." />;
  }

  return (
    <GuestCard>
      <FeedbackForm token={token} eventTitle={invite.eventTitle} eventDate={formatEventDate(invite.eventDate)} />
    </GuestCard>
  );
}
