-- Signed-in 3D activity for the names on one Admin > Players page.
-- Requires admin_rounds.sql. Match sessions by account, never by device.
begin;
create or replace function public.dlg_admin_player_3d(p_names text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  roleinfo jsonb;
  today date := (now() at time zone 'America/New_York')::date;
  result jsonb;
begin
  select to_jsonb(w) into roleinfo from public.admin_whoami() w;
  if auth.uid() is null or (roleinfo->>'admin')::boolean is not true
     or coalesce((roleinfo->>'banned')::boolean,false) then
    raise exception 'admin only' using errcode='42501';
  end if;

  with wanted as (
    select id, username from public.profiles
    where lower(username) in (select lower(n) from unnest(p_names) n)
  ), sessions as (
    select s.owner_id, s.mode, s.outcome, s.played, s.seen_at, s.course
    from public.dlg_round_sessions s join wanted p on p.id = s.owner_id
    where s.game = '3d'
      and s.started_at >= (today-29)::timestamp at time zone 'America/New_York'
  ), totals as (
    select owner_id, count(*) filter (where mode <> 'range') as rounds,
      count(*) filter (where mode <> 'range' and outcome = 'finish') as finished,
      count(*) filter (where mode = 'party') as multiplayer,
      sum(played) as seconds, max(seen_at) as last_played
    from sessions group by owner_id
  ), favorites as (
    select distinct on (owner_id) owner_id, course
    from sessions where mode <> 'range'
    group by owner_id, course
    order by owner_id, count(*) desc, max(seen_at) desc, course
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'username', p.username, 'rounds', coalesce(t.rounds,0),
    'finished', coalesce(t.finished,0), 'multiplayer', coalesce(t.multiplayer,0),
    'seconds', coalesce(t.seconds,0), 'last_played', t.last_played, 'favorite', f.course
  )), '[]'::jsonb) into result
  from wanted p left join totals t on t.owner_id=p.id
  left join favorites f on f.owner_id=p.id;
  return result;
end $$;
revoke all on function public.dlg_admin_player_3d(text[]) from public, anon;
grant execute on function public.dlg_admin_player_3d(text[]) to authenticated;
notify pgrst, 'reload schema';
commit;
