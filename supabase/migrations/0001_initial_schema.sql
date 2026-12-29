-- MedicalStock initial schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.pharmacies (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  address text,
  city text,
  state text default 'Uttar Pradesh',
  postal_code text,
  phone text,
  whatsapp text,
  opening_hours jsonb not null default '{}'::jsonb,
  logo_url text,
  public_description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pharmacy_licences (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  licence_number text not null,
  licence_type text,
  issued_on date,
  valid_until date,
  document_path text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pharmacy_id, licence_number)
);

create table if not exists public.pharmacists (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  full_name text not null,
  qualification text,
  registration_number text,
  council_name text,
  photo_url text,
  availability_note text,
  is_profile_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  name text not null,
  brand_name text,
  generic_name text,
  manufacturer text,
  strength text,
  dosage_form text,
  pack_size text,
  category text,
  requires_prescription boolean not null default false,
  is_listed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medicine_stock (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null unique references public.medicines(id) on delete cascade,
  status text not null default 'unknown'
    check (status in ('in_stock','low_stock','out_of_stock','unknown')),
  quantity integer check (quantity is null or quantity >= 0),
  last_updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.stock_update_history (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  medicine_id uuid references public.medicines(id) on delete set null,
  previous_status text,
  new_status text not null,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.pharmacy_users (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','manager','staff')),
  created_at timestamptz not null default now(),
  unique (pharmacy_id, user_id)
);

create index if not exists medicines_pharmacy_name_idx on public.medicines(pharmacy_id, name);
create index if not exists medicines_generic_name_idx on public.medicines(generic_name);
create index if not exists stock_history_pharmacy_date_idx on public.stock_update_history(pharmacy_id, created_at desc);

create or replace function public.is_pharmacy_member(target_pharmacy_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.pharmacy_users pu
    where pu.pharmacy_id = target_pharmacy_id and pu.user_id = auth.uid()
  ) or exists (
    select 1 from public.pharmacies p
    where p.id = target_pharmacy_id and p.owner_user_id = auth.uid()
  );
$$;

alter table public.pharmacies enable row level security;
alter table public.pharmacy_licences enable row level security;
alter table public.pharmacists enable row level security;
alter table public.medicines enable row level security;
alter table public.medicine_stock enable row level security;
alter table public.stock_update_history enable row level security;
alter table public.pharmacy_users enable row level security;

drop policy if exists "Public can read published pharmacies" on public.pharmacies;
create policy "Public can read published pharmacies" on public.pharmacies
for select using (is_published = true or owner_user_id = auth.uid());

drop policy if exists "Owners manage own pharmacy" on public.pharmacies;
create policy "Owners manage own pharmacy" on public.pharmacies
for all using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

drop policy if exists "Members manage licences" on public.pharmacy_licences;
create policy "Members manage licences" on public.pharmacy_licences
for all using (public.is_pharmacy_member(pharmacy_id))
with check (public.is_pharmacy_member(pharmacy_id));

drop policy if exists "Public read visible pharmacist profiles" on public.pharmacists;
create policy "Public read visible pharmacist profiles" on public.pharmacists
for select using (
  is_profile_public = true and exists (
    select 1 from public.pharmacies p where p.id = pharmacy_id and p.is_published = true
  )
  or public.is_pharmacy_member(pharmacy_id)
);
drop policy if exists "Members manage pharmacists" on public.pharmacists;
create policy "Members manage pharmacists" on public.pharmacists
for all using (public.is_pharmacy_member(pharmacy_id))
with check (public.is_pharmacy_member(pharmacy_id));

drop policy if exists "Public read listed medicines" on public.medicines;
create policy "Public read listed medicines" on public.medicines
for select using (
  is_listed = true and exists (
    select 1 from public.pharmacies p where p.id = pharmacy_id and p.is_published = true
  )
  or public.is_pharmacy_member(pharmacy_id)
);
drop policy if exists "Members manage medicines" on public.medicines;
create policy "Members manage medicines" on public.medicines
for all using (public.is_pharmacy_member(pharmacy_id))
with check (public.is_pharmacy_member(pharmacy_id));

drop policy if exists "Public read stock for listed medicines" on public.medicine_stock;
create policy "Public read stock for listed medicines" on public.medicine_stock
for select using (
  exists (
    select 1 from public.medicines m
    join public.pharmacies p on p.id = m.pharmacy_id
    where m.id = medicine_id and m.is_listed = true and p.is_published = true
  )
  or exists (
    select 1 from public.medicines m
    where m.id = medicine_id and public.is_pharmacy_member(m.pharmacy_id)
  )
);
drop policy if exists "Members manage stock" on public.medicine_stock;
create policy "Members manage stock" on public.medicine_stock
for all using (
  exists (select 1 from public.medicines m where m.id = medicine_id and public.is_pharmacy_member(m.pharmacy_id))
)
with check (
  exists (select 1 from public.medicines m where m.id = medicine_id and public.is_pharmacy_member(m.pharmacy_id))
);

drop policy if exists "Members read stock history" on public.stock_update_history;
create policy "Members read stock history" on public.stock_update_history
for select using (public.is_pharmacy_member(pharmacy_id));
drop policy if exists "Members add stock history" on public.stock_update_history;
create policy "Members add stock history" on public.stock_update_history
for insert with check (public.is_pharmacy_member(pharmacy_id));

drop policy if exists "Users read own pharmacy memberships" on public.pharmacy_users;
create policy "Users read own pharmacy memberships" on public.pharmacy_users
for select using (user_id = auth.uid());
drop policy if exists "Owners manage pharmacy memberships" on public.pharmacy_users;
create policy "Owners manage pharmacy memberships" on public.pharmacy_users
for all using (
  exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_user_id = auth.uid())
)
with check (
  exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_user_id = auth.uid())
);

grant execute on function public.is_pharmacy_member(uuid) to authenticated;
