-- =====================================================================
-- Konten (projects, certificates) + like sertifikat
-- Mengikuti sistem like proyek yang SUDAH ADA (tabel likes, toggle_like,
-- get_stats, register_view). Tidak ada data yang dihapus.
-- Backup sebelum dijalankan: supabase/backup/20261214_functions_before.sql
-- (isi tabel: supabase/backup/20261214_data_before.sql, tidak di-commit)
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Tabel konten (dibaca server Next.js lewat PostgREST, revalidate 60 s)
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

-- Supabase memberi anon/authenticated semua hak di tabel baru (default ACL),
-- jadi dicabut eksplisit: publik hanya boleh SELECT baris is_published.
revoke insert, update, delete, truncate on public.projects, public.certificates from anon, authenticated;
grant select on public.projects, public.certificates to anon, authenticated;

-- Seed: dua proyek yang sudah ada (id sama dengan likes.project_id).
-- on conflict do nothing = tidak menimpa editan dari dashboard.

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
-- 2. Storage bucket publik untuk gambar (upload lewat dashboard).
--    Bucket public = file bisa dibuka lewat URL publik tanpa policy;
--    sengaja TIDAK ada policy select di storage.objects supaya isi bucket
--    tidak bisa di-list oleh publik.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('certificates', 'certificates', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif']),
  ('projects',     'projects',     true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. Like sertifikat: pola sama persis dengan public.likes
--    (likes: project_id text, visitor_id uuid, PK keduanya, RLS tanpa policy,
--    hanya diakses lewat fungsi SECURITY DEFINER)
-- ---------------------------------------------------------------------

create table if not exists public.certificate_likes (
  certificate_id text not null,
  visitor_id     uuid not null,
  primary key (certificate_id, visitor_id)
);

alter table public.certificate_likes enable row level security;
revoke all on public.certificate_likes from anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. toggle_like (proyek): logika lama tidak berubah, kecuali validasi id.
--    Dulu: whitelist hard-code ['albertichal','altrack'].
--    Sekarang: id harus ada & is_published di public.projects (kedua id lama
--    sudah di-seed di atas, jadi hasilnya sama untuk proyek yang ada).
-- ---------------------------------------------------------------------

create or replace function public.toggle_like(p_project text, p_visitor uuid)
returns table(liked boolean, total bigint)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_deleted int;
begin
  if not exists (select 1 from projects where id = p_project and is_published) then
    raise exception 'invalid project';
  end if;

  delete from likes where project_id = p_project and visitor_id = p_visitor;
  get diagnostics v_deleted = row_count;

  if v_deleted > 0 then
    liked := false;
  elsif (select count(*) from likes) < 50000 then
    insert into likes (project_id, visitor_id) values (p_project, p_visitor)
    on conflict do nothing;
    liked := true;
  else
    liked := false;
  end if;

  select count(*) into total from likes where project_id = p_project;
  return next;
end $function$;

-- ---------------------------------------------------------------------
-- 5. toggle_certificate_like: salinan toggle_like untuk sertifikat
-- ---------------------------------------------------------------------

create or replace function public.toggle_certificate_like(p_certificate text, p_visitor uuid)
returns table(liked boolean, total bigint)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_deleted int;
begin
  if not exists (select 1 from certificates where id = p_certificate and is_published) then
    raise exception 'invalid certificate';
  end if;

  delete from certificate_likes where certificate_id = p_certificate and visitor_id = p_visitor;
  get diagnostics v_deleted = row_count;

  if v_deleted > 0 then
    liked := false;
  elsif (select count(*) from certificate_likes) < 50000 then
    insert into certificate_likes (certificate_id, visitor_id) values (p_certificate, p_visitor)
    on conflict do nothing;
    liked := true;
  else
    liked := false;
  end if;

  select count(*) into total from certificate_likes where certificate_id = p_certificate;
  return next;
end $function$;

-- ---------------------------------------------------------------------
-- 6. get_stats: bentuk lama tetap (views, likes, mine), ditambah
--    certificate_likes & certificate_mine. Views tetap satu counter
--    untuk seluruh website (counters.name = 'views').
-- ---------------------------------------------------------------------

create or replace function public.get_stats(p_visitor uuid)
returns json
language sql
stable
security definer
set search_path to 'public'
as $function$
  select json_build_object(
    'views', (select value from counters where name = 'views'),
    'likes', coalesce((select json_object_agg(project_id, c)
                       from (select project_id, count(*) c from likes group by project_id) t),
                      '{}'::json),
    'mine',  coalesce((select json_agg(project_id) from likes where visitor_id = p_visitor),
                      '[]'::json),
    'certificate_likes', coalesce((select json_object_agg(certificate_id, c)
                       from (select certificate_id, count(*) c from certificate_likes group by certificate_id) t),
                      '{}'::json),
    'certificate_mine',  coalesce((select json_agg(certificate_id) from certificate_likes where visitor_id = p_visitor),
                      '[]'::json)
  );
$function$;

-- Hak eksekusi sama dengan fungsi lama (anon & authenticated)
revoke all on function public.toggle_certificate_like(text, uuid) from public;
grant execute on function public.toggle_certificate_like(text, uuid) to anon, authenticated, service_role;

notify pgrst, 'reload schema';

commit;
