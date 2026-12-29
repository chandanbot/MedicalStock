-- READ-ONLY live Supabase audit for Medical Stock.
-- Run this in Supabase SQL Editor. It does not change tables, policies or data.

-- 1) Existing pharmacy-related tables and their columns.
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by table_name, ordinal_position;

-- 2) Foreign-key relationships between the pharmacy tables.
select
  tc.table_name,
  kcu.column_name,
  ccu.table_name as referenced_table,
  ccu.column_name as referenced_column,
  rc.delete_rule
from information_schema.table_constraints tc
join information_schema.key_column_usage kcu
  on tc.constraint_name = kcu.constraint_name
 and tc.constraint_schema = kcu.constraint_schema
join information_schema.constraint_column_usage ccu
  on ccu.constraint_name = tc.constraint_name
 and ccu.constraint_schema = tc.constraint_schema
join information_schema.referential_constraints rc
  on rc.constraint_name = tc.constraint_name
 and rc.constraint_schema = tc.constraint_schema
where tc.constraint_type = 'FOREIGN KEY'
  and tc.table_schema = 'public'
  and tc.table_name in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by tc.table_name, kcu.column_name;

-- 3) Row-level security enabled/forced status.
select n.nspname as schema_name, c.relname as table_name,
       c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by c.relname;

-- 4) Exact RLS policies, roles, commands and expressions.
select schemaname, tablename, policyname, permissive, roles,
       cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by tablename, policyname;

-- 5) Table-level and column-level SELECT grants for public API roles.
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
  and table_name in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by table_name, grantee, privilege_type;

select table_name, column_name, grantee, privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
  and table_name in (
    'pharmacies', 'pharmacy_licences', 'pharmacists', 'medicines',
    'medicine_stock', 'stock_update_history', 'pharmacy_users'
  )
order by table_name, grantee, column_name;

-- 6) Membership helper function definition and security mode.
select p.proname, p.prosecdef as security_definer,
       pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'is_pharmacy_member';

-- 7) Optional: licence-document storage buckets and object policies.
-- Supabase projects normally expose these in the storage schema.
select id, name, public as bucket_is_public
from storage.buckets
order by name;

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
order by policyname;
