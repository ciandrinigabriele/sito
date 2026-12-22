-- Apply after client_area.sql and stripe_payments.sql in the isolated test database.
begin;

alter table public.stripe_orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.client_profiles add column if not exists legacy_ria boolean not null default true;
alter table public.client_profiles alter column legacy_ria set default false;
alter table public.client_profiles add column if not exists legacy_bussola_purchase boolean not null default false;

create table if not exists public.course_checkout_config (
  singleton boolean primary key default true check (singleton),
  livemode boolean not null default false
);
insert into public.course_checkout_config (singleton) values (true) on conflict do nothing;
alter table public.course_checkout_config enable row level security;
revoke all on public.course_checkout_config from anon, authenticated;

create index if not exists stripe_orders_course_owner on public.stripe_orders (user_id, livemode, offer_code) where user_id is not null;
create unique index if not exists stripe_orders_one_open_course on public.stripe_orders (user_id, livemode)
  where user_id is not null and offer_code in ('bussola', 'ria', 'ria-upgrade')
    and status in ('pending', 'checkout_open', 'processing');

create or replace function public.client_course_access()
returns jsonb language sql stable security definer set search_path = ''
as $$
  with settings as (
    select livemode from public.course_checkout_config where singleton
  ), permissions as (
    select
      coalesce(p.role = 'admin' or p.legacy_ria or p.invitation_id is not null, false) as existing_ria,
      coalesce(p.legacy_bussola_purchase, false) as existing_bussola,
      coalesce(not p.is_active, false) as blocked,
      settings.livemode
    from settings left join public.client_profiles p on p.id = (select auth.uid())
  ), purchases as (
    select permissions.*,
      exists (select 1 from public.stripe_orders o
        where o.user_id = (select auth.uid()) and o.livemode = permissions.livemode
          and o.status in ('paid', 'partially_refunded') and o.currency = 'eur'
          and o.offer_code = 'bussola' and o.amount_total = 4700) as paid_bussola,
      exists (select 1 from public.stripe_orders o
        where o.user_id = (select auth.uid()) and o.livemode = permissions.livemode
          and o.status in ('paid', 'partially_refunded') and o.currency = 'eur'
          and ((o.offer_code = 'ria' and o.amount_total = 29700)
            or (o.offer_code = 'ria-upgrade' and o.amount_total = 25000))) as paid_ria
    from permissions
  )
  select jsonb_build_object(
    'bussola', not blocked and (existing_ria or existing_bussola or paid_bussola or paid_ria),
    'bussolaPaid', not blocked and (existing_bussola or paid_bussola),
    'ria', not blocked and (existing_ria or paid_ria),
    'blocked', blocked,
    'livemode', livemode
  ) from purchases
$$;
revoke all on function public.client_course_access() from public, anon, authenticated;
grant execute on function public.client_course_access() to authenticated;

create or replace function public.course_create_paid_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.user_id is not null and new.status = 'paid' and new.currency = 'eur'
    and new.livemode = (select livemode from public.course_checkout_config where singleton)
    and ((new.offer_code = 'bussola' and new.amount_total = 4700)
      or (new.offer_code = 'ria' and new.amount_total = 29700)
      or (new.offer_code = 'ria-upgrade' and new.amount_total = 25000)) then
    insert into public.client_profiles (id, full_name)
      select u.id, left(coalesce(u.raw_user_meta_data->>'full_name', ''), 120)
      from auth.users u where u.id = new.user_id
      on conflict (id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.course_create_paid_profile() from public, anon, authenticated;
drop trigger if exists course_create_paid_profile on public.stripe_orders;
create trigger course_create_paid_profile after insert or update of status on public.stripe_orders
  for each row execute function public.course_create_paid_profile();

drop policy if exists "client reads own journey" on public.client_journeys;
create policy "client reads own journey" on public.client_journeys for select to authenticated
  using (user_id = (select auth.uid()) and (select (public.client_course_access()->>'ria')::boolean));
drop policy if exists "client creates own journey" on public.client_journeys;
create policy "client creates own journey" on public.client_journeys for insert to authenticated
  with check (user_id = (select auth.uid()) and (select (public.client_course_access()->>'ria')::boolean));
drop policy if exists "client updates own journey" on public.client_journeys;
create policy "client updates own journey" on public.client_journeys for update to authenticated
  using (user_id = (select auth.uid()) and (select (public.client_course_access()->>'ria')::boolean))
  with check (user_id = (select auth.uid()) and (select (public.client_course_access()->>'ria')::boolean));

create table if not exists public.client_compasses (
  user_id uuid primary key references auth.users(id) on delete cascade,
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 100000),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.client_compasses enable row level security;
revoke all on public.client_compasses from anon, authenticated;
grant select, insert, update on public.client_compasses to authenticated;
drop policy if exists "client uses own compass" on public.client_compasses;
create policy "client uses own compass" on public.client_compasses for all to authenticated
  using (user_id = (select auth.uid()) and (select (public.client_course_access()->>'bussola')::boolean))
  with check (user_id = (select auth.uid()) and (select (public.client_course_access()->>'bussola')::boolean));

commit;
