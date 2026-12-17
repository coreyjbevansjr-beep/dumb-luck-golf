-- Uses the existing Classic event stream. Names always come from profiles joined
-- to the signed-in user stamped by the game_events insert trigger.
begin;
create or replace function public.dlg3d_activity(p_exclude boolean default true)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  who jsonb;
  current_et date := (now() at time zone 'America/New_York')::date;
  output jsonb;
begin
  select to_jsonb(w) into who from public.admin_whoami() w;
  if me is null or (who->>'admin')::boolean is not true or coalesce((who->>'banned')::boolean,false) then
    raise exception 'admin only' using errcode='42501';
  end if;
  with windows as (
    select d, (current_et-d+1)::timestamp at time zone 'America/New_York' as since
    from (values (1),(7),(30)) t(d)
  ), events as materialized (
    select user_id,visitor_id,created_at,event,mode
    from public.game_events
    where created_at >= (current_et-29)::timestamp at time zone 'America/New_York'
      and created_at <= now()
      and event in ('visit','round_start','round_finish','practice_start')
  ), my_devices as (
    select distinct visitor_id from events where user_id=me and visitor_id <> 'anon'
  ), filtered as (
    select w.d,e.* from windows w join events e on e.created_at>=w.since
    where not coalesce(p_exclude,true) or
      (e.user_id is distinct from me and not exists (select 1 from my_devices m where m.visitor_id=e.visitor_id))
  ), totals as (
    select d, count(distinct nullif(visitor_id,'anon')) devices,
      count(*) filter(where event='visit') visits,
      count(*) filter(where event='round_start') rounds,
      count(*) filter(where event='round_finish') finished,
      count(*) filter(where event='practice_start') practice
    from filtered group by d
  ), plays as (
    select d,user_id, max(created_at) as last_play, count(*) filter(where event='round_start') as starts,
      count(*) filter(where event='round_finish') as finishes,
      count(*) filter(where event='practice_start') as practice,
      (array_agg(mode order by created_at desc))[1] as latest
    from filtered where user_id is not null and event<>'visit' group by d,user_id
  ), people as (
    select w.d,p.username,p.created_at as joined, p.created_at>=w.since as fresh,
      a.last_play,a.starts,a.finishes,a.practice,a.latest
    from public.profiles p cross join windows w left join plays a on a.user_id=p.id and a.d=w.d
    where (p.created_at>=w.since or a.last_play is not null) and p.username is not null
  )
  select jsonb_object_agg(w.d,jsonb_build_object(
    'devices',coalesce(t.devices,0),'visits',coalesce(t.visits,0),'rounds',coalesce(t.rounds,0),
    'finished',coalesce(t.finished,0),'practice',coalesce(t.practice,0),
    'people',coalesce((select jsonb_agg(to_jsonb(p)-'d') from people p where p.d=w.d),'[]'::jsonb)))
  into output from windows w left join totals t using(d);
  return output;
end;
$$;
revoke all on function public.dlg3d_activity(boolean) from public,anon;
grant execute on function public.dlg3d_activity(boolean) to authenticated;
commit;
