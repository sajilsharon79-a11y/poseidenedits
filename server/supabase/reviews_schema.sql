-- Poseiden Edits — Client Reviews Schema & Row-Level Security (RLS)
-- Run this SQL inside your Supabase project: Dashboard -> SQL Editor -> New Query

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  service text not null check (char_length(trim(service)) between 2 and 100),
  liked_most text not null check (char_length(trim(liked_most)) between 3 and 300),
  could_be_better text default '' check (char_length(coalesce(could_be_better, '')) <= 300),
  would_recommend boolean not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null check (char_length(trim(comment)) between 20 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_status_created_at
  on public.reviews (status, created_at desc);

create index if not exists idx_reviews_status_rating
  on public.reviews (status, rating desc, created_at desc);

-- Enable strict Row-Level Security
alter table public.reviews enable row level security;

-- Public / anonymous callers can ONLY read approved reviews.
-- Pending and rejected reviews remain completely hidden from public queries.
drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (status = 'approved');

-- Note: No public INSERT, UPDATE, or DELETE policies are granted.
-- All review submissions and admin moderation actions go through the
-- Express backend using the secret SUPABASE_SERVICE_ROLE_KEY after
-- server-side validation, spam checks, rate limiting, and admin auth.
