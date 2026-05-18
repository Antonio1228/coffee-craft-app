-- Coffee Craft secure community schema
-- Note:
-- 1. Please enable Anonymous Sign-Ins in Supabase Auth before using this schema.
-- 2. This script resets the current community tables used during development.

create extension if not exists pgcrypto;

drop table if exists public.recipe_downloads cascade;
drop table if exists public.recipe_likes cascade;
drop table if exists public.community_recipes cascade;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 20),
  updated_at timestamptz not null default now()
);

create table public.community_recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  method text not null,
  level text not null,
  minutes integer not null check (minutes >= 0),
  tags text[] not null default '{}',
  description text not null,
  equipment text[] not null default '{}',
  grind text not null,
  water_temp text not null,
  base_coffee_g numeric not null check (base_coffee_g >= 0),
  base_water_ml numeric not null check (base_water_ml >= 0),
  base_milk_ml numeric check (base_milk_ml is null or base_milk_ml >= 0),
  tips text not null default '',
  steps text[] not null default '{}',
  author_name text not null check (char_length(author_name) between 1 and 20),
  author_id uuid not null references auth.users(id) on delete cascade,
  shared_at timestamptz not null default now()
);

create table public.recipe_likes (
  recipe_id uuid not null references public.community_recipes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table public.recipe_downloads (
  recipe_id uuid not null references public.community_recipes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create index if not exists community_recipes_shared_at_idx
  on public.community_recipes (shared_at desc);

create index if not exists community_recipes_author_id_idx
  on public.community_recipes (author_id);

create index if not exists recipe_likes_user_id_idx
  on public.recipe_likes (user_id);

create index if not exists recipe_downloads_user_id_idx
  on public.recipe_downloads (user_id);

alter table public.profiles enable row level security;
alter table public.community_recipes enable row level security;
alter table public.recipe_likes enable row level security;
alter table public.recipe_downloads enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "community read" on public.community_recipes;
create policy "community read"
on public.community_recipes
for select
to authenticated
using (true);

drop policy if exists "community insert own" on public.community_recipes;
create policy "community insert own"
on public.community_recipes
for insert
to authenticated
with check (auth.uid() = author_id);

drop policy if exists "community update own" on public.community_recipes;
create policy "community update own"
on public.community_recipes
for update
to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);

drop policy if exists "community delete own" on public.community_recipes;
create policy "community delete own"
on public.community_recipes
for delete
to authenticated
using (auth.uid() = author_id);

drop policy if exists "likes read" on public.recipe_likes;
create policy "likes read"
on public.recipe_likes
for select
to authenticated
using (true);

drop policy if exists "likes insert own" on public.recipe_likes;
create policy "likes insert own"
on public.recipe_likes
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "likes delete own" on public.recipe_likes;
create policy "likes delete own"
on public.recipe_likes
for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "downloads read" on public.recipe_downloads;
create policy "downloads read"
on public.recipe_downloads
for select
to authenticated
using (true);

drop policy if exists "downloads insert own" on public.recipe_downloads;
create policy "downloads insert own"
on public.recipe_downloads
for insert
to authenticated
with check (auth.uid() = user_id);
