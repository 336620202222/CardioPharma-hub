-- CardioPharma Hub database setup
-- Run this entire script in Supabase > SQL Editor > New query.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  disease_name text not null,
  topic text not null,
  content text not null,
  references_text text not null,
  author_name text,
  author_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists articles_status_category_idx on public.articles(status, category);
create index if not exists articles_disease_idx on public.articles(disease_name);

alter table public.profiles enable row level security;
alter table public.articles enable row level security;

-- Automatically create a profile for each new registered user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Helper: check whether the current user is an administrator.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_admin = true
  );
$$;

-- Profiles: users can read their own profile only.
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_admin());

-- Public can read published articles. Contributors can also see their own submissions.
drop policy if exists "Read published or own articles" on public.articles;
create policy "Read published or own articles" on public.articles
for select to anon, authenticated
using (status = 'published' or author_id = (select auth.uid()) or public.is_admin());

-- Logged-in users can submit only under their own user ID and submissions start pending.
drop policy if exists "Contributors submit pending articles" on public.articles;
create policy "Contributors submit pending articles" on public.articles
for insert to authenticated
with check (
  author_id = (select auth.uid())
  and status = 'pending'
  and length(trim(disease_name)) > 0
  and length(trim(topic)) > 0
  and length(trim(content)) > 0
  and length(trim(references_text)) > 0
);

-- Only administrators can publish, reject, or delete submissions.
drop policy if exists "Admins update articles" on public.articles;
create policy "Admins update articles" on public.articles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins delete articles" on public.articles;
create policy "Admins delete articles" on public.articles
for delete to authenticated
using (public.is_admin());

-- IMPORTANT: after you create your own account, make it an administrator:
-- Supabase > Table Editor > profiles > find your email > set is_admin = true.
-- Do not make every contributor an administrator.
