-- Make public stock snapshots read only from the latest publication and compute live availability from unexpired batches.
drop policy if exists "Public read published medicine snapshots" on public.medicine_publication_items;
create policy "Public read latest published medicine snapshots" on public.medicine_publication_items
for select to anon,authenticated
using (
 exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true)
 and exists(
  select 1 from public.medicine_publication_history h
  where h.id=publication_id and h.pharmacy_id=medicine_publication_items.pharmacy_id
  and h.published_at=(select max(h2.published_at) from public.medicine_publication_history h2 where h2.pharmacy_id=h.pharmacy_id)
 )
);

create or replace function public.publish_pharmacy_medicine_stock(p_pharmacy_id uuid,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_publication uuid; v_count integer;
begin
 if auth.uid() is null or not exists(select 1 from public.pharmacies p where p.id=p_pharmacy_id and p.owner_user_id=auth.uid()) then raise exception 'Not authorised for this pharmacy'; end if;
 insert into public.medicine_publication_history(pharmacy_id,published_by,note)
 values(p_pharmacy_id,auth.uid(),nullif(trim(p_note),'')) returning id into v_publication;
 insert into public.medicine_publication_items(publication_id,pharmacy_id,medicine_id,medicine_name,brand_name,generic_name,manufacturer,strength,dosage_form,category,availability_status,last_updated_at)
 select v_publication,m.pharmacy_id,m.id,m.name,m.brand_name,m.generic_name,m.manufacturer,m.strength,m.dosage_form,m.category,
 case
  when coalesce(q.expired_quantity,0)>0 and coalesce(q.available_quantity,0)=0 then 'expired'
  when coalesce(q.available_quantity,0)=0 then 'out_of_stock'
  when q.available_quantity<=m.minimum_stock_alert then 'low_stock'
  else 'in_stock'
 end,
 now()
 from public.medicines m
 left join lateral (
  select coalesce(sum(case when b.expiry_date is null or b.expiry_date>=current_date then b.quantity else 0 end),0)::integer as available_quantity,
   coalesce(sum(case when b.expiry_date<current_date then b.quantity else 0 end),0)::integer as expired_quantity
  from public.medicine_batches b where b.medicine_id=m.id
 ) q on true
 where m.pharmacy_id=p_pharmacy_id and m.is_listed=true and m.is_public_approved=true;
 get diagnostics v_count=row_count;
 update public.medicine_publication_history set item_count=v_count where id=v_publication;
 update public.medicines set public_updated_at=now() where pharmacy_id=p_pharmacy_id and is_listed=true and is_public_approved=true;
 return jsonb_build_object('publication_id',v_publication,'item_count',v_count,'published_at',now());
end; $$;
grant execute on function public.publish_pharmacy_medicine_stock(uuid,text) to authenticated;
