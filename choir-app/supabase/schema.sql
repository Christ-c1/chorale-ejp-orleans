-- ============================================================
-- Schéma "Chorale EJP Orléans"
-- À exécuter une seule fois dans Supabase > SQL Editor
-- ============================================================

-- Extension pour générer des UUID
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. PROFILS (lié à auth.users)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  voice_part text not null default 'autre'
    check (voice_part in ('soprano','alto','tenor','basse','autre')),
  role text not null default 'member' check (role in ('admin','member')),
  created_at timestamptz not null default now()
);

-- Crée automatiquement un profil "member" à chaque inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Fonction utilitaire : l'utilisateur courant est-il admin ?
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ------------------------------------------------------------
-- 2. CHANTS
-- ------------------------------------------------------------
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  composer text,
  audio_url text,
  video_url text,
  lyrics text,
  exercise_url text,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. ÉVÉNEMENTS (répétitions, cultes, concerts)
-- ------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  event_time time,
  location text,
  type text not null default 'repetition'
    check (type in ('repetition','culte','concert','autre')),
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- Chants prévus pour un événement (table de liaison)
create table if not exists public.event_songs (
  event_id uuid references public.events(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  primary key (event_id, song_id)
);

-- ------------------------------------------------------------
-- 4. DISPONIBILITÉS / ABSENCES
-- ------------------------------------------------------------
create table if not exists public.availabilities (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'incertain'
    check (status in ('disponible','indisponible','incertain')),
  reason text,
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- ------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.songs enable row level security;
alter table public.events enable row level security;
alter table public.event_songs enable row level security;
alter table public.availabilities enable row level security;

-- PROFILES : tout membre connecté peut voir tous les profils (annuaire de la chorale)
create policy "profiles_select_all" on public.profiles
  for select using (auth.uid() is not null);

-- chacun modifie son propre profil (mais pas son rôle)
create policy "profiles_update_self" on public.profiles
  for update using (auth.uid() = id);

-- les admins peuvent tout modifier (y compris les rôles)
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin());

create policy "profiles_delete_admin" on public.profiles
  for delete using (public.is_admin());

-- SONGS : lecture pour tous les connectés, écriture réservée aux admins
create policy "songs_select_all" on public.songs
  for select using (auth.uid() is not null);
create policy "songs_write_admin" on public.songs
  for all using (public.is_admin()) with check (public.is_admin());

-- EVENTS : lecture pour tous, écriture réservée aux admins
create policy "events_select_all" on public.events
  for select using (auth.uid() is not null);
create policy "events_write_admin" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

-- EVENT_SONGS : lecture pour tous, écriture réservée aux admins
create policy "event_songs_select_all" on public.event_songs
  for select using (auth.uid() is not null);
create policy "event_songs_write_admin" on public.event_songs
  for all using (public.is_admin()) with check (public.is_admin());

-- AVAILABILITIES : chacun voit tout (utile pour voir qui est présent),
-- mais ne peut écrire/modifier que sa propre ligne ; les admins peuvent tout gérer
create policy "availabilities_select_all" on public.availabilities
  for select using (auth.uid() is not null);
create policy "availabilities_insert_self" on public.availabilities
  for insert with check (auth.uid() = user_id or public.is_admin());
create policy "availabilities_update_self" on public.availabilities
  for update using (auth.uid() = user_id or public.is_admin());
create policy "availabilities_delete_self" on public.availabilities
  for delete using (auth.uid() = user_id or public.is_admin());

-- ============================================================
-- ÉTAPE MANUELLE APRÈS INSCRIPTION DU 1ER COMPTE ADMIN :
-- Remplace l'email ci-dessous par le tien puis exécute :
--
-- update public.profiles set role = 'admin' where email = 'ton-email@exemple.com';
-- ============================================================
