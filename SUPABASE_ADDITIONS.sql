-- ============================================================
-- CardioRisk AI — Recommended Supabase additions
-- Run these in your Supabase SQL editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. USER PROFILES TABLE
-- Stores display name, avatar URL, bio for each user.
-- Useful for the admin "User Management" page and profile settings.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.user_profiles enable row level security;

create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- 2. FEEDBACK TABLE
-- Lets users submit feedback after a prediction (helpful / not helpful + comment).
-- Helps improve the ML model and UX over time.
create table if not exists public.prediction_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  prediction_id uuid references public.prediction_history(id) on delete cascade not null,
  helpful boolean not null,
  comment text,
  created_at timestamptz default now()
);

alter table public.prediction_feedback enable row level security;

create policy "Users can insert own feedback"
  on public.prediction_feedback for insert
  with check (auth.uid() = user_id);

create policy "Users can view own feedback"
  on public.prediction_feedback for select
  using (auth.uid() = user_id);


-- 3. NOTIFICATIONS TABLE
-- Stores in-app notifications (e.g. "Your report is ready", "High-risk alert").
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  message text not null,
  type text default 'info' check (type in ('info', 'warning', 'success', 'error')),
  read boolean default false,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;

create policy "Users can view own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Users can update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id);


-- 4. USEFUL INDEXES (performance)
-- Speed up admin queries filtering by user or timestamp
create index if not exists idx_prediction_history_user_id
  on public.prediction_history(user_id);

create index if not exists idx_prediction_history_created_at
  on public.prediction_history(created_at desc);

create index if not exists idx_health_profiles_user_id
  on public.health_profiles(user_id);

create index if not exists idx_notifications_user_id_read
  on public.notifications(user_id, read);


-- 5. UPDATED_AT TRIGGER (for user_profiles)
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();
