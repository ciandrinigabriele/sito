begin;

alter table public.client_profiles add column if not exists legacy_ria boolean not null default true;
alter table public.client_profiles alter column legacy_ria set default false;
alter table public.client_profiles add column if not exists legacy_bussola_purchase boolean not null default false;

create table if not exists public.client_compasses (
  user_id uuid primary key references auth.users(id) on delete cascade,
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 100000),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.client_compasses enable row level security;
revoke all on public.client_compasses from anon, authenticated;
grant select, insert, update on public.client_compasses to authenticated;

-- Preserve the existing Stripe policies if the full checkout migration is already present.
do $$
begin
  if to_regprocedure('public.client_course_access()') is null then
    drop policy if exists "client uses own compass" on public.client_compasses;
    create policy "client uses own compass" on public.client_compasses for all to authenticated
      using (user_id = (select auth.uid()) and exists (
        select 1 from public.client_profiles p where p.id = (select auth.uid()) and p.is_active
      ))
      with check (user_id = (select auth.uid()) and exists (
        select 1 from public.client_profiles p where p.id = (select auth.uid()) and p.is_active
      ));

    -- Existing active clients keep their entitlement. A profile flagged only for the
    -- manual Bussola purchase cannot access the separate Respira/Immagina/Agisci data.
    drop policy if exists "client reads own journey" on public.client_journeys;
    create policy "client reads own journey" on public.client_journeys for select to authenticated using (
      user_id = (select auth.uid()) and exists (
        select 1 from public.client_profiles p where p.id = (select auth.uid()) and p.is_active
          and (p.role = 'admin' or p.legacy_ria or not p.legacy_bussola_purchase)
      )
    );
    drop policy if exists "client creates own journey" on public.client_journeys;
    create policy "client creates own journey" on public.client_journeys for insert to authenticated with check (
      user_id = (select auth.uid()) and exists (
        select 1 from public.client_profiles p where p.id = (select auth.uid()) and p.is_active
          and (p.role = 'admin' or p.legacy_ria or not p.legacy_bussola_purchase)
      )
    );
    drop policy if exists "client updates own journey" on public.client_journeys;
    create policy "client updates own journey" on public.client_journeys for update to authenticated using (
      user_id = (select auth.uid()) and exists (
        select 1 from public.client_profiles p where p.id = (select auth.uid()) and p.is_active
          and (p.role = 'admin' or p.legacy_ria or not p.legacy_bussola_purchase)
      )
    ) with check (user_id = (select auth.uid()));
  end if;
end $$;

notify pgrst, 'reload schema';
commit;
