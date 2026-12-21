// Mirrors the SQL schema in supabase/migrations/20260714000000_init.sql.
// Keep field names and nullability in sync with that file.

export interface SocialLink {
  label: string;
  url: string;
}

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  /** Null = the calendar file assumes 2 hours. */
  end_date: string | null;
  location: string | null;
  event_type: "cena" | "taller" | "otro";
  registration_url: string | null;
  capacity: number | null;
  cover_image_url: string | null;
  /** Shown on past-event cards as "Hosted by …". */
  host_name: string | null;
  /** That month's poster colors (#rrggbb) for the "Próximo evento" block. Null = brand red. */
  theme_bg: string | null;
  theme_ink: string | null;
  theme_accent: string | null;
  /** URL slug (/eventos/<slug>). Null only for rows created before the slug migration ran. */
  slug: string | null;
  /** Previous slugs; they redirect to the current one. */
  old_slugs: string[];
  created_at: string;
}

export interface SpeakerRow {
  id: string;
  name: string;
  role_title: string | null;
  bio: string | null;
  photo_url: string | null;
  social_links: SocialLink[];
  /** Set = headliner treatment (e.g. "Speaker sorpresa"). Null = regular. */
  spotlight_label: string | null;
  created_at: string;
}

export interface EventCounts {
  confirmed_count: number;
  waitlist_count: number;
}

export type EventWithSpeakers = EventRow & EventCounts & { speakers: SpeakerRow[] };

export type RsvpStatus = "confirmed" | "waitlist" | "cancelled";

export interface RsvpRow {
  id: string;
  event_id: string;
  name: string;
  email: string;
  status: RsvpStatus;
  discipline: string | null;
  discipline_other: string | null;
  created_at: string;
  updated_at: string;
}
