-- La Vitrina: up to 6 photos per piece (spec: docs/specs/2026-12-21-vitrina-photos-event-feedback-design.md).
-- The cover stays in image_path / image_width / image_height; the other photos,
-- in order, are [{"path","width","height"}] in extra_images. Additive on
-- purpose: the code already deployed keeps working before and after this runs.

alter table public.vitrina_works
  add column if not exists extra_images jsonb not null default '[]'::jsonb;

-- Keep 5 in sync with MAX_PHOTOS - 1 in src/lib/vitrina/validate.ts.
alter table public.vitrina_works
  add constraint vitrina_works_extra_images
    check (case when jsonb_typeof(extra_images) = 'array' then jsonb_array_length(extra_images) <= 5 else false end);

-- Set once a submission takes the upload, so one image never belongs to two
-- pieces (deleting one would break the other).
alter table public.vitrina_uploads add column if not exists used_at timestamptz;
update public.vitrina_uploads u set used_at = now()
where used_at is null and exists (select 1 from public.vitrina_works w where w.image_path = u.path);

-- Same columns and filter as before, plus extra_images at the end;
-- list_vitrina depends on this row type and picks it up through v.*.
create or replace view public.vitrina_public
with (security_invoker = true) as
select
  id, title, description, creator_name, creator_role, badge,
  link_website, link_instagram, link_behance, link_linkedin, link_dribbble,
  image_path, image_width, image_height, fries_count, published_at, extra_images
from public.vitrina_works
where status = 'published';

revoke all on public.vitrina_public from anon, authenticated;
grant select on public.vitrina_public to service_role;
