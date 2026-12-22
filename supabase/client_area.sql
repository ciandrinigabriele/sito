create extension if not exists pgcrypto;

create table if not exists public.client_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  token_hash text not null unique check (char_length(token_hash) = 64),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.client_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role text not null default 'client' check (role in ('client','admin')),
  is_active boolean not null default true,
  invitation_id uuid references public.client_invitations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_journeys (
  user_id uuid primary key references auth.users(id) on delete cascade,
  respira jsonb not null default '{}'::jsonb,
  immagina jsonb not null default '{}'::jsonb,
  agisci jsonb not null default '{}'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 160),
  description text not null default '' check (char_length(description) <= 1200),
  kind text not null default 'note' check (kind in ('note','pdf','audio','video','link')),
  file_path text,
  external_url text,
  is_published boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (file_path is not null or external_url is not null or kind = 'note')
);

create table if not exists public.client_material_assignments (
  material_id uuid not null references public.client_materials(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  opened_at timestamptz,
  completed_at timestamptz,
  primary key (material_id, user_id)
);

create index if not exists client_invitations_email_idx on public.client_invitations (email, created_at desc);
create index if not exists client_invitations_expires_idx on public.client_invitations (expires_at) where used_at is null and revoked_at is null;
create index if not exists client_material_assignments_user_idx on public.client_material_assignments (user_id, assigned_at desc);

alter table public.client_invitations enable row level security;
alter table public.client_profiles enable row level security;
alter table public.client_journeys enable row level security;
alter table public.client_materials enable row level security;
alter table public.client_material_assignments enable row level security;

revoke all on public.client_invitations from anon, authenticated;
revoke all on public.client_profiles from anon;
revoke all on public.client_journeys from anon;
revoke all on public.client_materials from anon, authenticated;
revoke all on public.client_material_assignments from anon, authenticated;
grant select on public.client_profiles to authenticated;
grant select, insert, update on public.client_journeys to authenticated;

drop policy if exists "client reads own active profile" on public.client_profiles;
create policy "client reads own active profile" on public.client_profiles for select to authenticated using (id = auth.uid());

drop policy if exists "client reads own journey" on public.client_journeys;
create policy "client reads own journey" on public.client_journeys for select to authenticated using (
  user_id = auth.uid() and exists (select 1 from public.client_profiles p where p.id = auth.uid() and p.is_active)
);
drop policy if exists "client creates own journey" on public.client_journeys;
create policy "client creates own journey" on public.client_journeys for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.client_profiles p where p.id = auth.uid() and p.is_active)
);
drop policy if exists "client updates own journey" on public.client_journeys;
create policy "client updates own journey" on public.client_journeys for update to authenticated using (
  user_id = auth.uid() and exists (select 1 from public.client_profiles p where p.id = auth.uid() and p.is_active)
) with check (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-audio', 'client-audio', false, 104857600, array['audio/mpeg'])
on conflict (id) do update set public = false;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-materials', 'client-materials', false, 52428800, array['application/pdf','audio/mpeg','audio/mp4','video/mp4','image/jpeg','image/png','image/webp','text/plain'])
on conflict (id) do update set public = false;

-- Nessuna policy Storage pubblica: gli audio vengono consegnati esclusivamente
-- dalla funzione server dopo la verifica della sessione e del profilo attivo.

-- Dopo avere creato il primo utente amministratore in Supabase Auth, promuoverlo
-- manualmente una sola volta sostituendo l'indirizzo qui sotto:
-- insert into public.client_profiles (id, full_name, role, is_active)
-- select id, 'Gabriele Ciandrini', 'admin', true from auth.users where email = 'EMAIL_DI_GABRIELE'
-- on conflict (id) do update set role = 'admin', is_active = true;
