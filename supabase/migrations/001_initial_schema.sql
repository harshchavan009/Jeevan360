-- JEEVAN360 Initial Supabase PostgreSQL Schema with Row Level Security (RLS)
-- Apply via Supabase SQL Editor or `supabase db push`.

create extension if not exists "pgcrypto";

-- 1. User profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'gu')),
  is_demo_persona boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- 2. Protection assessments
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  inputs jsonb not null,
  breakdown jsonb not null,
  notes text default '',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.assessments enable row level security;

create policy "Users own assessments select"
  on public.assessments for select using (auth.uid() = user_id);
create policy "Users own assessments insert"
  on public.assessments for insert with check (auth.uid() = user_id);
create policy "Users own assessments update"
  on public.assessments for update using (auth.uid() = user_id);
create policy "Users own assessments delete"
  on public.assessments for delete using (auth.uid() = user_id);

-- 3. Vault documents (files stored in private bucket `family-vault`)
create table if not exists public.vault_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('life_policy', 'health_policy', 'nominee_id', 'loan_schedule', 'other')),
  insurer_or_issuer text default '',
  policy_number_last4 text default '',
  renewal_date date,
  notes text default '',
  file_name text not null,
  file_size_bytes integer not null,
  storage_path text not null,
  mime_type text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.vault_documents enable row level security;

create policy "Users own vault select"
  on public.vault_documents for select using (auth.uid() = user_id);
create policy "Users own vault insert"
  on public.vault_documents for insert with check (auth.uid() = user_id);
create policy "Users own vault update"
  on public.vault_documents for update using (auth.uid() = user_id);
create policy "Users own vault delete"
  on public.vault_documents for delete using (auth.uid() = user_id);

-- 4. Decoded policy records
create table if not exists public.decoded_policies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_size_bytes integer not null,
  storage_path text not null,
  result jsonb not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.decoded_policies enable row level security;

create policy "Users own decoded select"
  on public.decoded_policies for select using (auth.uid() = user_id);
create policy "Users own decoded insert"
  on public.decoded_policies for insert with check (auth.uid() = user_id);
create policy "Users own decoded delete"
  on public.decoded_policies for delete using (auth.uid() = user_id);

-- 5. Assistant messages
create table if not exists public.assistant_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  language text not null check (language in ('en', 'hi', 'gu')),
  content text not null,
  sources jsonb not null default '[]'::jsonb,
  mode text not null default 'local_rag_fallback',
  created_at timestamptz not null default now()
);

alter table public.assistant_messages enable row level security;

create policy "Users own chat select"
  on public.assistant_messages for select using (auth.uid() = user_id);
create policy "Users own chat insert"
  on public.assistant_messages for insert with check (auth.uid() = user_id);
create policy "Users own chat delete"
  on public.assistant_messages for delete using (auth.uid() = user_id);

-- 6. Educational articles (public read)
create table if not exists public.articles (
  slug text primary key,
  title text not null,
  summary text not null,
  category text not null,
  reading_time_minutes integer not null,
  published_date date not null,
  source_label text not null,
  source_url text not null,
  content jsonb not null
);

alter table public.articles enable row level security;
create policy "Public read articles"
  on public.articles for select using (true);

-- 7. Article bookmarks (owner only)
create table if not exists public.article_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  article_slug text not null references public.articles(slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, article_slug)
);

alter table public.article_bookmarks enable row level security;
create policy "Users own bookmarks select"
  on public.article_bookmarks for select using (auth.uid() = user_id);
create policy "Users own bookmarks insert"
  on public.article_bookmarks for insert with check (auth.uid() = user_id);
create policy "Users own bookmarks delete"
  on public.article_bookmarks for delete using (auth.uid() = user_id);

-- 8. Activity events (owner only)
create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

alter table public.activity_events enable row level security;
create policy "Users own activity select"
  on public.activity_events for select using (auth.uid() = user_id);
create policy "Users own activity insert"
  on public.activity_events for insert with check (auth.uid() = user_id);

-- 9. Contact messages (write-only for anonymous/authenticated; no public select)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;
create policy "Anyone can submit contact message"
  on public.contact_messages for insert with check (true);
