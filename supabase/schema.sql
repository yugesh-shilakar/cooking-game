-- Supabase schema for Coop Kitchen MVP
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_config jsonb not null default '{"color":"#4C8BF5","hat":"cap"}'::jsonb,
  xp integer not null default 0,
  coins integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosmetics (
  id text primary key,
  type text not null,
  asset_key text not null,
  unlock_rule jsonb not null default '{}'::jsonb
);

create table if not exists public.user_cosmetics (
  user_id uuid not null references auth.users(id) on delete cascade,
  cosmetic_id text not null references public.cosmetics(id) on delete cascade,
  equipped boolean not null default false,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, cosmetic_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  room_code text not null,
  mode text not null check (mode = 'diner_coop'),
  level_id text not null,
  seed bigint not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  result jsonb
);

create table if not exists public.match_players (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null default 0,
  stars integer not null default 0,
  stats jsonb not null default '{}'::jsonb,
  primary key (match_id, user_id)
);

alter table public.profiles enable row level security;
alter table public.user_cosmetics enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;

create policy "profiles self read" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles self write" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = user_id);

create policy "user_cosmetics self read" on public.user_cosmetics for select using (auth.uid() = user_id);
create policy "user_cosmetics self write" on public.user_cosmetics for insert with check (auth.uid() = user_id);
create policy "user_cosmetics self update" on public.user_cosmetics for update using (auth.uid() = user_id);

create policy "match_players self read" on public.match_players for select using (auth.uid() = user_id);
-- matches/match_players writes should use service role from trusted server.
