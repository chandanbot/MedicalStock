grant select(id,pharmacy_id,published_at,item_count) on public.medicine_publication_history to anon;
drop policy if exists "Public read latest publication timestamp" on public.medicine_publication_history;
create policy "Public read latest publication timestamp" on public.medicine_publication_history
for select to anon,authenticated using (
 exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.is_published=true)
 and published_at=(select max(h2.published_at) from public.medicine_publication_history h2 where h2.pharmacy_id=medicine_publication_history.pharmacy_id)
);

-- Keep approval and public snapshots under privileged review; stock ledger writes only through atomic RPCs.
revoke insert,update on public.medicines from authenticated;
grant insert(pharmacy_id,name,brand_name,generic_name,manufacturer,strength,dosage_form,pack_size,category,requires_prescription,is_listed,composition,unit,medicine_photo_url,mrp,selling_price,purchase_price,minimum_stock_alert,updated_at)
on public.medicines to authenticated;
grant update(name,brand_name,generic_name,manufacturer,strength,dosage_form,pack_size,category,requires_prescription,is_listed,composition,unit,medicine_photo_url,mrp,selling_price,purchase_price,minimum_stock_alert,updated_at)
on public.medicines to authenticated;
grant delete on public.medicines to authenticated;

revoke insert,update,delete on public.medicine_batches from authenticated;
grant select on public.medicine_batches to authenticated;
revoke insert,update,delete on public.medicine_stock from authenticated;
grant select on public.medicine_stock to authenticated;
revoke insert,update,delete on public.stock_movements from authenticated;
grant select on public.stock_movements to authenticated;
revoke insert,update,delete on public.medicine_publication_history from authenticated;
grant select on public.medicine_publication_history to authenticated;
revoke insert,update,delete on public.medicine_publication_items from authenticated;
grant select on public.medicine_publication_items to authenticated;
