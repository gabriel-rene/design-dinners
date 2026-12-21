# Vitrina photos + event feedback — implementation plan

**Goal:** up to 6 swipeable photos per Vitrina piece, and an automatic, nameless feedback form after every event.
**Spec:** `docs/specs/2026-12-21-vitrina-photos-event-feedback-design.md`
**Stack:** Next.js 16, Neon (events, RSVPs, feedback), Supabase (Vitrina), Resend, Vitest, Playwright.

## Global constraints

- `.env.local` normally points at the **production** Neon DB. Tests for this work run against a local Postgres only.
- `scripts/migrate-neon.mjs` re-runs every file and splits on `;`: statements must be idempotent, no `;` inside comments.
- Copy in plain Puerto Rican Spanish. WCAG 2.2 AA. Never log guest details.
- Migrations must be applied before the merge: Supabase `20261221000000_vitrina_photos.sql`, Neon `db/010_event_feedback.sql`.

## Review focus

1. The same image sent twice, or in two pieces → refused, never shared.
2. One photo of six fails to upload → the form keeps everything; retry only re-sends what is missing.
3. A half-finished approve (3 of 6 photos moved) → approving again completes it.
4. The feedback link opened twice, or by a cancelled guest → clear message, no second answer.
5. An old event must never trigger emails when this goes live.

## Tasks

- [ ] **1. Vitrina data.** Migration (`extra_images`, `used_at`, view). `validate.ts`: `MAX_PHOTOS = 6`, `UploadedImage`, `parseWorkInput` → `images: UploadedImage[]` (1–6, distinct paths). `db.ts`: `claimUploads`/`releaseUploads`, `insertWork`, approve/hide/delete over all photos, `extraImages` on `PublicWork` and `AdminWork`. Tests: `validate.test.ts`, `db.int.test.ts`.
- [ ] **2. Submit form + admin card.** `SubmitWorkForm` with a photo tray (add, remove, cover, progress); `submitVitrinaWork` checks and claims every photo; `VitrinaReviewCard` shows them all.
- [ ] **3. Sideways swipe.** `PhotoCarousel.tsx` inside `VitrinaSlide`; ←/→ in `VitrinaFeed`. Test: `e2e/vitrina.spec.ts`.
- [ ] **4. Feedback data + rules.** `db/010`; `src/lib/feedback/validate.ts` (`parseFeedback`), `src/lib/feedback/db.ts` (`getFeedbackInvite`, `saveFeedback`, `getEventFeedback`). Tests for both.
- [ ] **5. Form + admin page.** `/opinion/[token]`, `/admin/eventos/[id]/opiniones`, links from the event list and the reservations page.
- [ ] **6. Email.** `RsvpEmailKind` + `ReminderKind` gain `"feedback"`; `claimNextReminder` window = 1–3 days after the end; cron route sends it last. Tests: `rsvp-email.test.ts`, `reminders.test.ts`, `rsvp-db.int.test.ts`.
- [ ] **7. Verify.** Unit, DB, e2e, lint, build, visual check at phone and desktop size, fresh-eyes review.
