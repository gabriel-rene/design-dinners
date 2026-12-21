# Vitrina: several photos per piece · Event feedback email — design

**Date:** 2026-12-21 · **Status:** approved by the owner · **Plan:** `docs/plans/2026-12-21-vitrina-photos-event-feedback.md`

## Why

- Creators want to show a project from several angles. Today a piece holds one image.
- After an event nobody asks guests how it went. The organizers want ratings and comments to make the next one better.

## 1. Vitrina: up to 6 photos per piece

- One submission, one approval, one post. The first photo is the cover (landing teaser, share image).
- Visitors swipe sideways between photos. Up/down still changes piece. Desktop has arrow buttons and ←/→ keys.
- JPG, PNG or WebP, 4.5 MB each. No video, no PDF. Existing pieces do not change.
- Creator can add in several goes, remove a photo, and pick the cover.
- Uploads per IP per day go from 6 to 24, so 3 full pieces plus retries fit.

**Approaches:** (A, chosen) several photos inside one piece; (B) each photo becomes its own piece — rejected, one person could fill the feed.

**Data:** the cover stays in `vitrina_works.image_*`; the rest go in `extra_images jsonb` (`[{path,width,height}]`, max 5), so the deployed code keeps working while the migration is applied. `vitrina_uploads.used_at` marks an upload as taken, so one image can never belong to two pieces.

## 2. Event feedback

- The daily 10 AM job (noon retry) emails every **confirmed** guest the day after the event ends. If a run fails, guests are still picked up until 3 days after. Older events get nothing.
- The email has one button to `/opinion/<token>` (the guest's existing RSVP token).
- Form: "¿Fuiste?" (required) · 1–5 stars (required if they went) · ¿Qué te gustó? · ¿Qué podemos mejorar? · ¿Qué tema quieres para la próxima? · Otros comentarios.
- One answer per guest. **Answers carry no name**: the RSVP only records *that* the guest answered; the answer row stores the event and the day, with no link back. The form says so.
- Admin: `/admin/eventos/<id>/opiniones` shows the average, the spread, how many answered, and the comments.

**Approaches:** (A, chosen) own form on the existing reminder job; (B) Google Forms — rejected, needs a new form per event and lives outside the admin.

## Not doing

Video/PDF uploads, editing a published piece, feedback for past events, reminders to people who did not answer.
