-- Backup definisi fungsi public SEBELUM migrasi 20261214 (diambil 2026-12-14T05:36:21.173Z).
-- Pulihkan: jalankan file ini di SQL Editor (CREATE OR REPLACE).

-- get_stats(uuid)
CREATE OR REPLACE FUNCTION public.get_stats(p_visitor uuid)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select json_build_object(
    'views', (select value from counters where name = 'views'),
    'likes', coalesce((select json_object_agg(project_id, c)
                       from (select project_id, count(*) c from likes group by project_id) t),
                      '{}'::json),
    'mine',  coalesce((select json_agg(project_id) from likes where visitor_id = p_visitor),
                      '[]'::json)
  );
$function$;

-- register_view(uuid)
CREATE OR REPLACE FUNCTION public.register_view(p_visitor uuid)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_total bigint;
  v_rows int;
begin
  select value into v_total from counters where name = 'views';
  if v_total < 100000 then
    insert into views (visitor_id) values (p_visitor) on conflict do nothing;
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      update counters set value = value + 1
      where name = 'views' returning value into v_total;
    end if;
  end if;
  return v_total;
end $function$;

-- toggle_like(text,uuid)
CREATE OR REPLACE FUNCTION public.toggle_like(p_project text, p_visitor uuid)
 RETURNS TABLE(liked boolean, total bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_deleted int;
begin
  if p_project <> all (array['albertichal','altrack']) then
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

