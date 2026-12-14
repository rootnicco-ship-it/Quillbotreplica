-- Wordloom database schema for Supabase.
-- Paste this whole file into Supabase → SQL Editor → New query, then press Run.
-- It is safe to run more than once.

-- 1. Profiles: one row per user, holds the subscription plan.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  plan_expires_at timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can read their own profile. They can NOT change their plan:
-- only the server (Stripe webhook, using the service-role key) can.
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles
  for select using (auth.uid() = id);

-- Create a profile automatically whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users who signed up before this script ran.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- 2. History: every paraphrase, check, summary and translation a signed-in user makes.
create table if not exists public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tool text not null check (tool in ('paraphrase', 'grammar', 'summarize', 'translate', 'assist')),
  mode text,
  input text not null,
  output text not null,
  created_at timestamptz not null default now()
);

create index if not exists history_user_created_idx on public.history (user_id, created_at desc);
create index if not exists history_user_tool_created_idx on public.history (user_id, tool, created_at desc);

alter table public.history enable row level security;

drop policy if exists "Read own history" on public.history;
create policy "Read own history" on public.history
  for select using (auth.uid() = user_id);

drop policy if exists "Insert own history" on public.history;
create policy "Insert own history" on public.history
  for insert with check (auth.uid() = user_id);

drop policy if exists "Delete own history" on public.history;
create policy "Delete own history" on public.history
  for delete using (auth.uid() = user_id);

-- To give yourself Premium for testing (without Stripe), run:
--   update public.profiles set plan = 'premium' where email = 'you@example.com';
