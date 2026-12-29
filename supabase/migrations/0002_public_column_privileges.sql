-- Restrict anonymous reads to fields intended for public pharmacy pages.
-- Existing rows and table structure are preserved; no columns or records are removed.

-- Remove inherited/table-wide anonymous SELECT grants first, then grant only
-- the columns queried by public pages. RLS policies still decide which rows are visible.
revoke select on table public.pharmacies from public, anon;
grant select (id, name, slug, address, city, state, postal_code, phone, whatsapp,
  opening_hours, logo_url, public_description, is_published, created_at, updated_at)
  on table public.pharmacies to anon;

revoke select on table public.pharmacists from public, anon;
grant select (id, pharmacy_id, full_name, qualification, registration_number,
  council_name, photo_url, availability_note, is_profile_public, created_at, updated_at)
  on table public.pharmacists to anon;

revoke select on table public.medicines from public, anon;
grant select (id, pharmacy_id, name, brand_name, generic_name, strength,
  dosage_form, category, is_listed, created_at, updated_at)
  on table public.medicines to anon;

-- Public visitors may see availability status and its timestamp, never exact
-- inventory quantities or the identity of the staff member who updated stock.
revoke select on table public.medicine_stock from public, anon;
grant select (medicine_id, status, last_updated_at)
  on table public.medicine_stock to anon;

-- These tables contain owner/member or operational information and remain private.
revoke all on table public.pharmacy_licences from public, anon;
revoke all on table public.pharmacy_users from public, anon;
revoke all on table public.stock_update_history from public, anon;

-- Authenticated application users retain SELECT access; row access is still
-- constrained by the existing RLS policies and owner/member checks.
grant select on table public.pharmacies, public.pharmacy_licences,
  public.pharmacists, public.medicines, public.medicine_stock,
  public.stock_update_history, public.pharmacy_users to authenticated;
