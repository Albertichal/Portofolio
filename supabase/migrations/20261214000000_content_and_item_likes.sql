-- =====================================================================
-- Portfolio: projects + certificates from Supabase, likes for both.
--
-- Run ONCE in the Supabase SQL Editor (it is also safe to run again).
-- Nothing is dropped: old functions are renamed to *_legacy and the old
-- likes table is left untouched (its rows are copied, not moved).
--
-- What it does
--   1. tables  public.projects, public.certificates  (+ RLS: public read of
--      published rows only, no public insert/update/delete)
--   2. seed    the two current projects (albertichal, altrack)
--   3. storage public buckets "certificates" and "projects" (public read only)
--   4. likes   new table public.item_likes (item_type 'project'|'certificate'),
--              existing project likes are copied into it
--   5. RPCs    get_stats(p_visitor)            -> views + project & certificate likes
--              toggle_item_like(type, id, visitor)
--              toggle_like(p_project, p_visitor)  (old name, kept for old clients)
--              register_view is NOT touched.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Content tables
-- ---------------------------------------------------------------------

create table if not exists public.projects (
  id            text primary key,
  name          text        not null,
  stack         text[]      not null default '{}',
  domain        text,
  repo          text,
  demo_video    text,
  images        text[]      not null default '{}',
  readme        text        not null default '',
  case_problem  text,
  case_solution text,
  case_result   text,
  sort_order    int         not null default 0,
  is_published  boolean     not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists public.certificates (
  id             text primary key,
  title          text        not null,
  issuer         text        not null,
  issued_on      date,
  image_url      text        not null,
  credential_url text,
  sort_order     int         not null default 0,
  is_published   boolean     not null default true,
  created_at     timestamptz not null default now()
);

alter table public.projects     enable row level security;
alter table public.certificates enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Public can read published certificates" on public.certificates;
create policy "Public can read published certificates"
  on public.certificates for select
  to anon, authenticated
  using (is_published = true);

-- read only for the public API roles (no insert/update/delete policies exist either)
revoke insert, update, delete, truncate on public.projects, public.certificates from anon, authenticated;
grant select on public.projects, public.certificates to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Seed: the projects currently in app/data/projects.ts
--    (on conflict do nothing = never overwrites edits made in the dashboard)
-- ---------------------------------------------------------------------

insert into public.projects (id, name, stack, domain, readme, sort_order)
values
  ('albertichal', 'AlbertIchal Portfolio', array['Next.js', 'TypeScript', 'WebGL'],
   'https://albertichal.my.id',
   'My Spider-Man themed personal portfolio. A scroll-driven single page with a WebGL dissolve effect in the hero, a climbing transition between slides, and an interactive career timeline.',
   10),
  ('altrack', 'AlTrack', array['Laravel', 'MySQL'],
   'https://www.altrack.my.id/',
   'A web app for logging gym workouts: progress, schedules, and training history. Built with a Laravel + MySQL backend.',
   20)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. Storage buckets (public read only; uploads happen in the dashboard)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('certificates', 'certificates', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif']),
  ('projects',     'projects',     true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif'])
on conflict (id) do update set public = true;

drop policy if exists "Public can read portfolio images" on storage.objects;
create policy "Public can read portfolio images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('certificates', 'projects'));

-- ---------------------------------------------------------------------
-- 4. Likes for projects AND certificates
-- ---------------------------------------------------------------------

create table if not exists public.item_likes (
  item_type  text        not null check (item_type in ('project', 'certificate')),
  item_id    text        not null,
  visitor_id text        not null,
  created_at timestamptz not null default now(),
  primary key (item_type, item_id, visitor_id)
);

create index if not exists item_likes_item_idx on public.item_likes (item_type, item_id);

-- only reachable through the SECURITY DEFINER functions below
alter table public.item_likes enable row level security;
revoke all on public.item_likes from anon, authenticated;

-- Copy existing project likes from the old likes table (any public table that
-- has a "*project*" column and a "*visitor*" column). Runs only while
-- item_likes has no project likes yet, so re-running cannot bring back likes
-- that were removed later. The old table itself is not changed.
do $$
declare
  t    record;
  pcol text;
  vcol text;
  tcol text;
  n    bigint;
begin
  if exists (select 1 from public.item_likes where item_type = 'project') then
    raise notice 'item_likes already has project likes, skipping copy';
    return;
  end if;

  for t in
    select table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
      and table_name not in ('item_likes', 'projects', 'certificates')
  loop
    pcol := null; vcol := null; tcol := null;

    select column_name into pcol from information_schema.columns
     where table_schema = 'public' and table_name = t.table_name and column_name ilike '%project%'
     order by ordinal_position limit 1;
    select column_name into vcol from information_schema.columns
     where table_schema = 'public' and table_name = t.table_name and column_name ilike '%visitor%'
     order by ordinal_position limit 1;
    select column_name into tcol from information_schema.columns
     where table_schema = 'public' and table_name = t.table_name and column_name = 'created_at';

    if pcol is not null and vcol is not null then
      execute format(
        'insert into public.item_likes (item_type, item_id, visitor_id, created_at)
         select ''project'', %1$I::text, %2$I::text, %3$s
         from public.%4$I
         where %1$I is not null and %2$I is not null
         on conflict do nothing',
        pcol, vcol,
        case when tcol is null then 'now()' else 'created_at::timestamptz' end,
        t.table_name);
      get diagnostics n = row_count;
      raise notice 'Copied % project like(s) from public.% (columns %, %)', n, t.table_name, pcol, vcol;
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 5. RPCs
-- ---------------------------------------------------------------------

-- Keep the old get_stats / toggle_like as *_legacy (renamed once, never dropped).
-- get_stats_legacy keeps counting site views; the new get_stats reads views from it.
do $$
declare
  f regprocedure;
begin
  if not exists (select 1 from pg_proc where proname = 'get_stats_legacy' and pronamespace = 'public'::regnamespace) then
    for f in select oid::regprocedure from pg_proc where proname = 'get_stats' and pronamespace = 'public'::regnamespace loop
      execute format('alter function %s rename to get_stats_legacy', f);
      raise notice 'Renamed % to get_stats_legacy', f;
    end loop;
  end if;

  if not exists (select 1 from pg_proc where proname = 'toggle_like_legacy' and pronamespace = 'public'::regnamespace) then
    for f in select oid::regprocedure from pg_proc where proname = 'toggle_like' and pronamespace = 'public'::regnamespace loop
      execute format('alter function %s rename to toggle_like_legacy', f);
      raise notice 'Renamed % to toggle_like_legacy', f;
    end loop;
  end if;

  -- the legacy like function wrote to the old table: no longer callable by the public
  for f in select oid::regprocedure from pg_proc where proname = 'toggle_like_legacy' and pronamespace = 'public'::regnamespace loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- Site-wide view count, taken from the old get_stats (whatever its exact shape).
create or replace function public.portfolio_views(p_visitor text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  argt text;
  r    jsonb;
  v    text;
begin
  select format_type(p.proargtypes[0], null) into argt
  from pg_proc p
  where p.proname = 'get_stats_legacy' and p.pronamespace = 'public'::regnamespace and p.pronargs = 1
  limit 1;

  if argt is null then
    return 0;
  end if;

  execute format('select to_jsonb(t) from public.get_stats_legacy($1::%s) t limit 1', argt)
    into r using p_visitor;

  v := r ->> 'views';
  if v is null then
    -- function returning a single json value: {"t": {"views": ...}}
    select e.value ->> 'views' into v from jsonb_each(r) e where jsonb_typeof(e.value) = 'object' limit 1;
  end if;
  return coalesce(v::bigint, 0);
exception when others then
  return 0;
end $$;

revoke execute on function public.portfolio_views(text) from public, anon, authenticated;

-- { views, likes, mine, certificate_likes, certificate_mine }
-- "likes"/"mine" stay project-only so the current live site keeps working.
create or replace function public.get_stats(p_visitor text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'views', public.portfolio_views(p_visitor),
    'likes', coalesce((
      select jsonb_object_agg(item_id, n)
      from (select item_id, count(*) as n from public.item_likes where item_type = 'project' group by item_id) s
    ), '{}'::jsonb),
    'mine', coalesce((
      select jsonb_agg(item_id) from public.item_likes where item_type = 'project' and visitor_id = p_visitor
    ), '[]'::jsonb),
    'certificate_likes', coalesce((
      select jsonb_object_agg(item_id, n)
      from (select item_id, count(*) as n from public.item_likes where item_type = 'certificate' group by item_id) s
    ), '{}'::jsonb),
    'certificate_mine', coalesce((
      select jsonb_agg(item_id) from public.item_likes where item_type = 'certificate' and visitor_id = p_visitor
    ), '[]'::jsonb)
  );
$$;

-- Toggle a like. The id must exist (and be published) in projects/certificates:
-- no hard-coded whitelist any more.
create or replace function public.toggle_item_like(p_type text, p_id text, p_visitor text)
returns table (liked boolean, total bigint)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_type is null or p_type not in ('project', 'certificate') then
    raise exception 'invalid item type';
  end if;
  if p_visitor is null or p_visitor !~ '^[0-9A-Fa-f-]{8,64}$' then
    raise exception 'invalid visitor id';
  end if;
  if p_type = 'project' and not exists (select 1 from public.projects where id = p_id and is_published) then
    raise exception 'unknown project';
  end if;
  if p_type = 'certificate' and not exists (select 1 from public.certificates where id = p_id and is_published) then
    raise exception 'unknown certificate';
  end if;

  delete from public.item_likes where item_type = p_type and item_id = p_id and visitor_id = p_visitor;
  if found then
    liked := false;
  else
    insert into public.item_likes (item_type, item_id, visitor_id) values (p_type, p_id, p_visitor);
    liked := true;
  end if;

  select count(*) into total from public.item_likes where item_type = p_type and item_id = p_id;
  return next;
end $$;

-- Old name, same behaviour for projects (used by the version of the site on main).
create or replace function public.toggle_like(p_project text, p_visitor text)
returns table (liked boolean, total bigint)
language sql
security definer
set search_path = public
as $$
  select * from public.toggle_item_like('project', p_project, p_visitor);
$$;

grant execute on function public.get_stats(text)                    to anon, authenticated;
grant execute on function public.toggle_item_like(text, text, text) to anon, authenticated;
grant execute on function public.toggle_like(text, text)            to anon, authenticated;

commit;

-- let the REST API see the new tables/functions right away
notify pgrst, 'reload schema';
