-- Batch-aware medicine and stock management. Existing medicines, medicine_stock and stock_update_history are retained.
alter table public.medicines
  add column if not exists composition text,
  add column if not exists unit text,
  add column if not exists medicine_photo_url text,
  add column if not exists selling_price numeric(12,2),
  add column if not exists purchase_price numeric(12,2),
  add column if not exists minimum_stock_alert integer not null default 5,
  add column if not exists is_public_approved boolean not null default false,
  add column if not exists public_updated_at timestamptz;
alter table public.medicines add constraint medicines_minimum_stock_alert_nonnegative check (minimum_stock_alert >= 0);
alter table public.medicines add constraint medicines_selling_price_nonnegative check (selling_price is null or selling_price >= 0);
alter table public.medicines add constraint medicines_purchase_price_nonnegative check (purchase_price is null or purchase_price >= 0);
alter table public.medicine_stock add column if not exists minimum_stock_alert integer not null default 5;

create table if not exists public.medicine_batches (
 id uuid primary key default gen_random_uuid(),
 pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
 medicine_id uuid not null references public.medicines(id) on delete cascade,
 batch_number text, expiry_date date, quantity integer not null default 0 check(quantity>=0),
 purchase_price numeric(12,2) check(purchase_price is null or purchase_price>=0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(medicine_id,batch_number,expiry_date)
);
create index if not exists medicine_batches_pharmacy_expiry_idx on public.medicine_batches(pharmacy_id,expiry_date);
create index if not exists medicine_batches_medicine_idx on public.medicine_batches(medicine_id);

create table if not exists public.stock_movements (
 id uuid primary key default gen_random_uuid(),
 pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
 medicine_id uuid not null references public.medicines(id) on delete cascade,
 batch_id uuid references public.medicine_batches(id) on delete set null,
 movement_type text not null check(movement_type in ('increase','decrease','correction','opening')),
 quantity_before integer not null check(quantity_before>=0), quantity_change integer not null,
 quantity_after integer not null check(quantity_after>=0), reason text not null,
 changed_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create index if not exists stock_movements_pharmacy_date_idx on public.stock_movements(pharmacy_id,created_at desc);

create table if not exists public.medicine_publication_history (
 id uuid primary key default gen_random_uuid(),
 pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
 published_by uuid references auth.users(id) on delete set null,
 published_at timestamptz not null default now(), item_count integer not null default 0 check(item_count>=0), note text
);
create index if not exists medicine_publication_history_pharmacy_date_idx on public.medicine_publication_history(pharmacy_id,published_at desc);
create table if not exists public.medicine_publication_items (
 id uuid primary key default gen_random_uuid(),
 publication_id uuid not null references public.medicine_publication_history(id) on delete cascade,
 pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
 medicine_id uuid not null references public.medicines(id) on delete cascade,
 medicine_name text not null, brand_name text, generic_name text, manufacturer text,
 strength text, dosage_form text, category text,
 availability_status text not null check(availability_status in ('in_stock','low_stock','out_of_stock','expired')),
 last_updated_at timestamptz not null, unique(publication_id,medicine_id)
);
create index if not exists medicine_publication_items_pharmacy_idx on public.medicine_publication_items(pharmacy_id,publication_id);

-- Preserve existing stock quantities by creating a legacy batch for each medicine with stock.
insert into public.medicine_batches(pharmacy_id,medicine_id,batch_number,quantity)
select m.pharmacy_id,s.medicine_id,'LEGACY-'||left(s.id::text,8),coalesce(s.quantity,0)
from public.medicine_stock s join public.medicines m on m.id=s.medicine_id
where coalesce(s.quantity,0)>0 and not exists(select 1 from public.medicine_batches b where b.medicine_id=s.medicine_id);
update public.medicine_stock s set minimum_stock_alert=m.minimum_stock_alert from public.medicines m where m.id=s.medicine_id;

alter table public.medicine_batches enable row level security;
alter table public.stock_movements enable row level security;
alter table public.medicine_publication_history enable row level security;
alter table public.medicine_publication_items enable row level security;

drop policy if exists "Members manage medicines" on public.medicines;
drop policy if exists "Public read listed medicines" on public.medicines;
drop policy if exists "Owners manage medicines" on public.medicines;
create policy "Owners manage medicines" on public.medicines for all to authenticated
using(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()))
with check(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
drop policy if exists "Members manage stock" on public.medicine_stock;
drop policy if exists "Public read stock for listed medicines" on public.medicine_stock;
drop policy if exists "Owners manage stock" on public.medicine_stock;
create policy "Owners manage stock" on public.medicine_stock for all to authenticated
using(exists(select 1 from public.medicines m join public.pharmacies p on p.id=m.pharmacy_id where m.id=medicine_id and p.owner_user_id=auth.uid()))
with check(exists(select 1 from public.medicines m join public.pharmacies p on p.id=m.pharmacy_id where m.id=medicine_id and p.owner_user_id=auth.uid()));

revoke select on public.medicines from anon,public;
revoke select on public.medicine_stock from anon,public;
grant select(id,pharmacy_id,name,brand_name,generic_name,manufacturer,strength,dosage_form,pack_size,category,requires_prescription,is_listed,created_at,updated_at) on public.medicines to anon;
grant select(medicine_id,status,last_updated_at) on public.medicine_stock to anon;

create policy "Owners manage medicine batches" on public.medicine_batches for all to authenticated
using(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()))
with check(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
create policy "Owners read stock movements" on public.stock_movements for select to authenticated
using(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
create policy "Owners add stock movements" on public.stock_movements for insert to authenticated
with check(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
create policy "Owners read publication history" on public.medicine_publication_history for select to authenticated
using(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
create policy "Owners publish stock" on public.medicine_publication_history for insert to authenticated
with check(published_by=auth.uid() and exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_user_id=auth.uid()));
create policy "Public read published medicine snapshots" on public.medicine_publication_items for select to anon,authenticated
using(exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true));
grant select,insert,update,delete on public.medicine_batches to authenticated;
grant select,insert on public.stock_movements to authenticated;
grant select,insert on public.medicine_publication_history to authenticated;
grant select,insert,delete on public.medicine_publication_items to authenticated;
grant select on public.medicine_publication_items to anon;
revoke all on public.stock_movements,public.medicine_publication_history from anon,public;

create or replace function public.adjust_medicine_batch_stock(
 p_pharmacy_id uuid,p_medicine_id uuid,p_batch_id uuid,p_mode text,p_quantity integer,p_reason text,
 p_batch_number text default null,p_expiry_date date default null,p_purchase_price numeric default null
) returns jsonb language plpgsql security definer set search_path=public as $$
declare v_batch public.medicine_batches%rowtype; v_before integer:=0; v_after integer; v_delta integer; v_min integer; v_total integer; v_status text;
begin
 if auth.uid() is null or not exists(select 1 from public.pharmacies p where p.id=p_pharmacy_id and p.owner_user_id=auth.uid()) then raise exception 'Not authorised for this pharmacy'; end if;
 if p_quantity is null or p_quantity<0 or length(trim(coalesce(p_reason,'')))<3 then raise exception 'Enter a valid quantity and adjustment reason'; end if;
 if not exists(select 1 from public.medicines m where m.id=p_medicine_id and m.pharmacy_id=p_pharmacy_id) then raise exception 'Medicine does not belong to this pharmacy'; end if;
 if p_batch_id is not null then
  select * into v_batch from public.medicine_batches where id=p_batch_id and medicine_id=p_medicine_id and pharmacy_id=p_pharmacy_id for update;
  if not found then raise exception 'Batch not found'; end if;
 else
  insert into public.medicine_batches(pharmacy_id,medicine_id,batch_number,expiry_date,quantity,purchase_price)
  values(p_pharmacy_id,p_medicine_id,nullif(trim(p_batch_number),''),p_expiry_date,0,p_purchase_price) returning * into v_batch;
 end if;
 v_before:=v_batch.quantity;
 if p_mode='increase' then v_after:=v_before+p_quantity;
 elsif p_mode='decrease' then v_after:=v_before-p_quantity;
 elsif p_mode='correct' then v_after:=p_quantity;
 else raise exception 'Invalid stock adjustment mode'; end if;
 if v_after<0 then raise exception 'Stock cannot be negative'; end if;
 v_delta:=v_after-v_before;
 update public.medicine_batches set quantity=v_after,updated_at=now() where id=v_batch.id;
 insert into public.stock_movements(pharmacy_id,medicine_id,batch_id,movement_type,quantity_before,quantity_change,quantity_after,reason,changed_by)
 values(p_pharmacy_id,p_medicine_id,v_batch.id,p_mode,v_before,v_delta,v_after,trim(p_reason),auth.uid());
 select minimum_stock_alert into v_min from public.medicines where id=p_medicine_id;
 select coalesce(sum(quantity),0)::integer into v_total from public.medicine_batches where medicine_id=p_medicine_id and (expiry_date is null or expiry_date>=current_date);
 v_status:=case when v_total=0 then 'out_of_stock' when v_total<=v_min then 'low_stock' else 'in_stock' end;
 insert into public.medicine_stock(medicine_id,quantity,status,minimum_stock_alert,last_updated_at,updated_by)
 values(p_medicine_id,v_total,v_status,v_min,now(),auth.uid())
 on conflict(medicine_id) do update set quantity=excluded.quantity,status=excluded.status,minimum_stock_alert=excluded.minimum_stock_alert,last_updated_at=excluded.last_updated_at,updated_by=excluded.updated_by;
 return jsonb_build_object('batch_id',v_batch.id,'quantity',v_after,'available_quantity',v_total,'status',v_status);
end; $$;
grant execute on function public.adjust_medicine_batch_stock(uuid,uuid,uuid,text,integer,text,text,date,numeric) to authenticated;

create or replace function public.publish_pharmacy_medicine_stock(p_pharmacy_id uuid,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_publication uuid; v_count integer;
begin
 if auth.uid() is null or not exists(select 1 from public.pharmacies p where p.id=p_pharmacy_id and p.owner_user_id=auth.uid()) then raise exception 'Not authorised for this pharmacy'; end if;
 insert into public.medicine_publication_history(pharmacy_id,published_by,note) values(p_pharmacy_id,auth.uid(),nullif(trim(p_note),'')) returning id into v_publication;
 insert into public.medicine_publication_items(publication_id,pharmacy_id,medicine_id,medicine_name,brand_name,generic_name,manufacturer,strength,dosage_form,category,availability_status,last_updated_at)
 select v_publication,m.pharmacy_id,m.id,m.name,m.brand_name,m.generic_name,m.manufacturer,m.strength,m.dosage_form,m.category,
 case when coalesce(s.quantity,0)=0 then 'out_of_stock' when coalesce(s.quantity,0)<=m.minimum_stock_alert then 'low_stock' else 'in_stock' end,coalesce(s.last_updated_at,now())
 from public.medicines m left join public.medicine_stock s on s.medicine_id=m.id
 where m.pharmacy_id=p_pharmacy_id and m.is_listed=true and m.is_public_approved=true;
 get diagnostics v_count=row_count;
 update public.medicine_publication_history set item_count=v_count where id=v_publication;
 update public.medicines set public_updated_at=now() where pharmacy_id=p_pharmacy_id and is_listed=true and is_public_approved=true;
 return jsonb_build_object('publication_id',v_publication,'item_count',v_count,'published_at',now());
end; $$;
grant execute on function public.publish_pharmacy_medicine_stock(uuid,text) to authenticated;
