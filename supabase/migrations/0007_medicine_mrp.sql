alter table public.medicines add column if not exists mrp numeric(12,2);
alter table public.medicines add constraint medicines_mrp_nonnegative check(mrp is null or mrp>=0);
