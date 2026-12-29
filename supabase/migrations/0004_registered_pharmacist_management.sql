-- Registered Pharmacist Management
-- Reuse the existing pharmacists table and pharmacy foreign key.
alter table public.pharmacists
  add column if not exists gender text,
  add column if not exists date_of_birth date,
  add column if not exists mobile_number text,
  add column if not exists email_address text,
  add column if not exists registration_council text,
  add column if not exists registration_issued_on date,
  add column if not exists registration_renewal_on date,
  add column if not exists professional_experience text,
  add column if not exists employment_status text not null default 'active',
  add column if not exists joining_date date,
  add column if not exists working_days text,
  add column if not exists working_hours text,
  add column if not exists current_availability text,
  add column if not exists registration_certificate_path text,
  add column if not exists qualification_certificate_path text,
  add column if not exists verification_status text not null default 'pending',
  add column if not exists verification_note text;

alter table public.pharmacists
  drop constraint if exists pharmacists_verification_status_check;
alter table public.pharmacists
  add constraint pharmacists_verification_status_check
  check (verification_status in ('pending','verified','rejected'));

alter table public.pharmacists
  drop constraint if exists pharmacists_employment_status_check;
alter table public.pharmacists
  add constraint pharmacists_employment_status_check
  check (employment_status in ('active','inactive','on_leave','contract'));

create index if not exists pharmacists_pharmacy_id_idx on public.pharmacists(pharmacy_id);

-- Certificates are private. Reuse the existing public-assets bucket for photographs.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('pharmacist-private-documents','pharmacist-private-documents',false,10485760,
  array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Owners access pharmacist private documents" on storage.objects;
create policy "Owners access pharmacist private documents"
on storage.objects for all to authenticated
using (
  bucket_id='pharmacist-private-documents'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text=(storage.foldername(name))[1] and p.owner_user_id=auth.uid()
  )
)
with check (
  bucket_id='pharmacist-private-documents'
  and exists (
    select 1 from public.pharmacies p
    where p.id::text=(storage.foldername(name))[1] and p.owner_user_id=auth.uid()
  )
);

-- Only verified, explicitly public profiles are visible to anonymous visitors.
drop policy if exists "Public read visible pharmacist profiles" on public.pharmacists;
create policy "Public read visible pharmacist profiles"
on public.pharmacists for select to anon, authenticated
using (
  is_profile_public=true and verification_status='verified'
  and exists (select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true)
);

-- Replace broad member management with owner-only row policies.
drop policy if exists "Members manage pharmacists" on public.pharmacists;
drop policy if exists "Owners manage own pharmacists" on public.pharmacists;
create policy "Owners manage own pharmacists"
on public.pharmacists for all to authenticated
using (exists (select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()))
with check (exists (select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));

-- Authenticated users can read their own rows. Owners can write profile fields,
-- but cannot set verification_status or verification_note via the public API.
revoke insert,update on table public.pharmacists from authenticated;
grant insert (
  pharmacy_id,full_name,qualification,registration_number,council_name,photo_url,
  availability_note,is_profile_public,gender,date_of_birth,mobile_number,email_address,
  registration_council,registration_issued_on,registration_renewal_on,professional_experience,
  employment_status,joining_date,working_days,working_hours,current_availability,
  registration_certificate_path,qualification_certificate_path,updated_at
) on public.pharmacists to authenticated;
grant update (
  full_name,qualification,registration_number,council_name,photo_url,availability_note,
  is_profile_public,gender,date_of_birth,mobile_number,email_address,registration_council,
  registration_issued_on,registration_renewal_on,professional_experience,employment_status,
  joining_date,working_days,working_hours,current_availability,registration_certificate_path,
  qualification_certificate_path,updated_at
) on public.pharmacists to authenticated;
grant delete on public.pharmacists to authenticated;

-- Public column-level SELECT only; no contact details, DOB, employment documents or certificate paths.
revoke select on table public.pharmacists from anon, public;
grant select (
  id,pharmacy_id,full_name,qualification,registration_number,council_name,registration_council,
  photo_url,availability_note,working_days,working_hours,current_availability,
  is_profile_public,verification_status,created_at,updated_at
) on public.pharmacists to anon;

-- Authenticated owner pages need private details for their own rows, subject to RLS.
grant select on public.pharmacists to authenticated;
