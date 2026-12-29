-- Medical Store Profile Management
-- Adds only fields missing from the existing pharmacy/licence schema.
alter table public.pharmacies
  add column if not exists display_name text,
  add column if not exists owner_full_name text,
  add column if not exists alternate_phone text,
  add column if not exists email_address text,
  add column if not exists shop_number text,
  add column if not exists street_area text,
  add column if not exists district text,
  add column if not exists google_maps_url text,
  add column if not exists banner_url text,
  add column if not exists weekly_off text,
  add column if not exists store_description text;

alter table public.pharmacy_licences
  add column if not exists licence_holder_name text;

-- Public image assets only. Licence documents are stored in a separate private bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pharmacy-public-assets', 'pharmacy-public-assets', true, 5242880,
   array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pharmacy-private-licences', 'pharmacy-private-licences', false, 10485760,
   array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public asset reads are intentionally public; writes/deletes require the pharmacy owner.
drop policy if exists "Public can view pharmacy public assets" on storage.objects;
create policy "Public can view pharmacy public assets"
on storage.objects for select to public
using (bucket_id = 'pharmacy-public-assets');

drop policy if exists "Owners upload pharmacy public assets" on storage.objects;
create policy "Owners upload pharmacy public assets"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'pharmacy-public-assets'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
);

drop policy if exists "Owners update pharmacy public assets" on storage.objects;
create policy "Owners update pharmacy public assets"
on storage.objects for update to authenticated
using (
  bucket_id = 'pharmacy-public-assets'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
)
with check (
  bucket_id = 'pharmacy-public-assets'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
);

drop policy if exists "Owners delete pharmacy public assets" on storage.objects;
create policy "Owners delete pharmacy public assets"
on storage.objects for delete to authenticated
using (
  bucket_id = 'pharmacy-public-assets'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
);

-- Private licence files: no public/anon read policy exists. Owner-only storage access.
drop policy if exists "Owners access private pharmacy licences" on storage.objects;
create policy "Owners access private pharmacy licences"
on storage.objects for all to authenticated
using (
  bucket_id = 'pharmacy-private-licences'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
)
with check (
  bucket_id = 'pharmacy-private-licences'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text = (storage.foldername(name))[1]
      and p.owner_user_id = auth.uid()
  )
);

-- Public API may read only explicitly public profile fields, never private contact or licence data.
revoke select on table public.pharmacies from anon, public;
grant select (
  id, name, display_name, slug, address, shop_number, street_area, city, district,
  state, postal_code, phone, opening_hours, weekly_off, logo_url, banner_url,
  public_description, store_description, is_published, created_at, updated_at
) on table public.pharmacies to anon;

-- Licence records are owner-managed, not manager/staff-managed.
drop policy if exists "Members manage licences" on public.pharmacy_licences;
drop policy if exists "Owners manage own pharmacy licences" on public.pharmacy_licences;
create policy "Owners manage own pharmacy licences"
on public.pharmacy_licences for all to authenticated
using (
  exists (select 1 from public.pharmacies p
    where p.id = pharmacy_id and p.owner_user_id = auth.uid())
)
with check (
  exists (select 1 from public.pharmacies p
    where p.id = pharmacy_id and p.owner_user_id = auth.uid())
);

-- Remove the previously granted alternate WhatsApp field from anonymous access.
revoke select (whatsapp) on table public.pharmacies from anon, public;

-- Existing authenticated policies continue to scope rows. Licence records remain non-public.
