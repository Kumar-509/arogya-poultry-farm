-- Restrict direct API access to private customer records.
-- Apply in the Supabase SQL editor or through the Supabase migration CLI.
begin;

alter table public.orders enable row level security;
alter table public.user_addresses enable row level security;

-- Remove existing policies on these two private tables. Permissive policies
-- are combined with OR, so retaining an open policy would defeat ownership.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('orders', 'user_addresses')
  loop
    execute format('drop policy %I on %I.%I',
      p.policyname, p.schemaname, p.tablename);
  end loop;
end
$$;

revoke all privileges on table public.orders, public.user_addresses
  from public, anon, authenticated;

-- Orders are created and managed through the server.
grant select on public.orders to authenticated;
grant select, insert, update, delete on public.user_addresses to authenticated;
grant all privileges on public.orders, public.user_addresses to service_role;

create policy orders_owner_read on public.orders
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy addresses_owner_read on public.user_addresses
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy addresses_owner_insert on public.user_addresses
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy addresses_owner_update on public.user_addresses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy addresses_owner_delete on public.user_addresses
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Permit address inserts if the ID uses a serial sequence.
do $$
declare seq text;
begin
  seq := pg_get_serial_sequence('public.user_addresses', 'id');
  if seq is not null then
    execute format('grant usage, select on sequence %s to authenticated, service_role', seq);
  end if;
end
$$;

commit;
