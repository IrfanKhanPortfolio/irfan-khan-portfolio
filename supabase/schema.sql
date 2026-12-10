-- =====================================================================
--  Glass Portfolio — Supabase schema, Row Level Security, storage, seed
--  Run this whole file once in: Supabase Dashboard → SQL Editor → New query
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Admins: only emails listed here can write anything.
-- After running this file, run:  insert into public.admins(email) values ('you@example.com');
-- (the same email must exist in Authentication → Users)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

alter table public.admins enable row level security;
drop policy if exists "admins read own list" on public.admins;
create policy "admins read own list" on public.admins for select using (public.is_admin());

-- ---------------------------------------------------------------------
-- Site config: one row 'draft' (what you edit) and one row 'published' (what visitors see)
-- ---------------------------------------------------------------------
create table if not exists public.site_config (
  id text primary key check (id in ('draft', 'published')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_config enable row level security;
drop policy if exists "public reads published config" on public.site_config;
create policy "public reads published config" on public.site_config
  for select using (id = 'published' or public.is_admin());
drop policy if exists "admin writes config" on public.site_config;
create policy "admin writes config" on public.site_config
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort int not null default 0,
  visible boolean not null default true
);

-- ---------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  tags text[] not null default '{}',
  client text not null default '',
  project_date date,
  external_url text not null default '',
  thumbnail text not null default '',
  images text[] not null default '{}',
  video_url text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Experience
-- ---------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  position text not null default '',
  period text not null default '',
  kind text not null default 'job' check (kind in ('job', 'freelance', 'client')),
  responsibilities text not null default '',
  achievements text not null default '',
  sort int not null default 0,
  visible boolean not null default true
);

-- ---------------------------------------------------------------------
-- Skills & software
-- ---------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'skill' check (kind in ('software', 'skill')),
  name text not null,
  level int not null default 80 check (level between 0 and 100),
  icon_text text not null default '',
  icon_url text not null default '',
  sort int not null default 0,
  visible boolean not null default true
);

-- ---------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  icon text not null default 'sparkles',
  sort int not null default 0,
  visible boolean not null default true
);

-- ---------------------------------------------------------------------
-- Social links
-- ---------------------------------------------------------------------
create table if not exists public.socials (
  id uuid primary key default gen_random_uuid(),
  platform text not null default 'link',
  label text not null,
  url text not null default '',
  sort int not null default 0,
  visible boolean not null default true
);

-- ---------------------------------------------------------------------
-- Resume versions (PDF files live in Storage bucket "media")
-- ---------------------------------------------------------------------
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  file_path text not null,
  file_url text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
-- only one resume can be public at a time
create unique index if not exists resumes_one_public on public.resumes (is_public) where is_public;

-- ---------------------------------------------------------------------
-- Contact form messages
-- ---------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.categories  enable row level security;
alter table public.projects    enable row level security;
alter table public.experiences enable row level security;
alter table public.skills      enable row level security;
alter table public.services    enable row level security;
alter table public.socials     enable row level security;
alter table public.resumes     enable row level security;
alter table public.messages    enable row level security;

-- public read (only visible / published rows), admin full access
drop policy if exists "read categories" on public.categories;
create policy "read categories" on public.categories for select using (visible or public.is_admin());
drop policy if exists "admin categories" on public.categories;
create policy "admin categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read projects" on public.projects;
create policy "read projects" on public.projects for select using (published or public.is_admin());
drop policy if exists "admin projects" on public.projects;
create policy "admin projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read experiences" on public.experiences;
create policy "read experiences" on public.experiences for select using (visible or public.is_admin());
drop policy if exists "admin experiences" on public.experiences;
create policy "admin experiences" on public.experiences for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read skills" on public.skills;
create policy "read skills" on public.skills for select using (visible or public.is_admin());
drop policy if exists "admin skills" on public.skills;
create policy "admin skills" on public.skills for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read services" on public.services;
create policy "read services" on public.services for select using (visible or public.is_admin());
drop policy if exists "admin services" on public.services;
create policy "admin services" on public.services for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read socials" on public.socials;
create policy "read socials" on public.socials for select using (visible or public.is_admin());
drop policy if exists "admin socials" on public.socials;
create policy "admin socials" on public.socials for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read public resume" on public.resumes;
create policy "read public resume" on public.resumes for select using (is_public or public.is_admin());
drop policy if exists "admin resumes" on public.resumes;
create policy "admin resumes" on public.resumes for all using (public.is_admin()) with check (public.is_admin());

-- messages: anyone may send one (validated by the CHECK constraints above), only admin can read/manage
drop policy if exists "anyone can send message" on public.messages;
create policy "anyone can send message" on public.messages for insert
  with check (is_read = false);
drop policy if exists "admin reads messages" on public.messages;
create policy "admin reads messages" on public.messages for select using (public.is_admin());
drop policy if exists "admin updates messages" on public.messages;
create policy "admin updates messages" on public.messages for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes messages" on public.messages;
create policy "admin deletes messages" on public.messages for delete using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage bucket "media" (images, videos, PDFs) — public read, admin-only write
-- ---------------------------------------------------------------------
-- 52428800 bytes = 50 MB per file, the maximum allowed on the Supabase Free plan.
-- (Also check Supabase → Storage → Settings → "Global file size limit" is 50 MB or higher.)
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------
-- Starter content (all editable from the dashboard)
-- ---------------------------------------------------------------------
insert into public.categories (name, slug, sort) values
  ('Graphic Design', 'graphic-design', 1),
  ('Social Media Design', 'social-media-design', 2),
  ('Branding & Identity', 'branding-identity', 3),
  ('Advertising Creatives', 'advertising-creatives', 4),
  ('Digital Marketing Campaigns', 'digital-marketing-campaigns', 5),
  ('Marketing Strategy', 'marketing-strategy', 6),
  ('Website & Landing Page Design', 'website-landing-page-design', 7),
  ('Video Editing', 'video-editing', 8),
  ('Content Creation', 'content-creation', 9),
  ('Other Projects', 'other-projects', 10)
on conflict (slug) do nothing;

insert into public.services (title, description, icon, sort)
select * from (values
  ('Graphic Design', 'Posters, print and digital visuals with a strong editorial point of view.', 'palette', 1),
  ('Social Media Creative Design', 'Scroll-stopping post, story and carousel systems for every platform.', 'layers', 2),
  ('Brand Identity Design', 'Logos, type, colour and guidelines that make a brand unmistakable.', 'pen', 3),
  ('Digital Marketing', 'Full-funnel campaigns that connect creative with measurable growth.', 'megaphone', 4),
  ('Social Media Management', 'Planning, publishing and community care with a consistent voice.', 'globe', 5),
  ('Paid Advertising', 'Meta and Google ad creative, targeting and optimisation.', 'target', 6),
  ('Marketing Strategy', 'Positioning, audience research and roadmaps you can act on.', 'chart', 7),
  ('Video Editing', 'Reels, promos and motion edits with tight pacing and clean sound.', 'film', 8),
  ('Content Creation', 'Photo, video and copy produced for your brand, end to end.', 'camera', 9)
) as v(title, description, icon, sort)
where not exists (select 1 from public.services);

insert into public.skills (kind, name, level, icon_text, sort)
select * from (values
  ('software', 'Adobe Photoshop', 90, 'Ps', 1),
  ('software', 'Adobe Illustrator', 85, 'Ai', 2),
  ('software', 'Adobe Premiere Pro', 80, 'Pr', 3),
  ('software', 'Adobe After Effects', 70, 'Ae', 4),
  ('software', 'Figma', 80, 'Fi', 5),
  ('software', 'Canva', 90, 'Cv', 6),
  ('software', 'CapCut', 85, 'Cc', 7),
  ('skill', 'Social Media Marketing', 90, '', 1),
  ('skill', 'Meta Ads', 85, '', 2),
  ('skill', 'Google Ads', 75, '', 3),
  ('skill', 'SEO', 70, '', 4),
  ('skill', 'Content Strategy', 85, '', 5),
  ('skill', 'Campaign Management', 85, '', 6),
  ('skill', 'Analytics & Reporting', 75, '', 7),
  ('skill', 'Brand Strategy', 80, '', 8)
) as v(kind, name, level, icon_text, sort)
where not exists (select 1 from public.skills);
