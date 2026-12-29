-- Public multi-page pharmacy website: expose only verified licence fields and approved profile fields.
grant select(display_name,owner_full_name,alternate_phone,email_address,shop_number,street_area,district,google_maps_url,banner_url,weekly_off,store_description)
on public.pharmacies to anon;

-- Licence documents and verification workflow remain private. Only verified public licence metadata is readable.
revoke select on table public.pharmacy_licences from public,anon;
grant select(id,pharmacy_id,licence_number,licence_type,licence_holder_name,issued_on,valid_until,verification_status,created_at)
on public.pharmacy_licences to anon;
drop policy if exists "Public read verified pharmacy licences" on public.pharmacy_licences;
create policy "Public read verified pharmacy licences"
on public.pharmacy_licences for select to anon
using (
 verification_status='verified'
 and exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true)
);

-- Public stock history exposes only dates and item counts, never author, notes, or internal movements.
grant select(id,pharmacy_id,published_at,item_count) on public.medicine_publication_history to anon;
drop policy if exists "Public read latest publication timestamp" on public.medicine_publication_history;
drop policy if exists "Public read pharmacy publication history" on public.medicine_publication_history;
create policy "Public read pharmacy publication history"
on public.medicine_publication_history for select to anon
using (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true));
