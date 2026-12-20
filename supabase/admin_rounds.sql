-- One cumulative snapshot per round. Never store a name, party link or shot.
begin;
create table if not exists public.dlg_round_sessions (
  run uuid primary key, device text, owner_id uuid, game text not null,
  course text not null, mode text not null, hole int not null,
  reached int not null, after_hole boolean not null, played int not null,
  outcome text not null, revision int not null, started_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
-- A null status is paused or predates presence tracking. The last authenticated
-- owner stays available for device exclusion even when a newer packet is anonymous.
alter table public.dlg_round_sessions add column if not exists live_status text;
alter table public.dlg_round_sessions enable row level security;
revoke all on public.dlg_round_sessions from public,anon,authenticated;
create index if not exists dlg_round_start_idx on public.dlg_round_sessions (started_at);
create index if not exists dlg_round_seen_idx on public.dlg_round_sessions (seen_at);
create or replace function public.dlg_round_snapshot(
 p_run uuid, p_device text, p_game text, p_course text, p_mode text, p_hole int,
 p_reached int, p_after boolean, p_played int, p_outcome text, p_revision int
) returns void language plpgsql security definer set search_path = '' as $$
begin
 if p_run is null or p_game is null or p_game not in ('3d','classic')
    or p_course is null or p_course !~ '^[a-z0-9_-]{1,40}$'
    or p_mode is null or p_mode not in ('solo','party','daily','pin','challenge','match','tournament','range')
    or p_hole is null or p_hole not between 1 and 30
    or p_reached is null or p_reached not between 1 and 1073741823
    or (p_reached & (1 << (p_hole-1)))=0 or p_after is null
    or p_played is null or p_played not between 0 and 86400
    or p_outcome is null or p_outcome not in ('open','paused','quit','switch','finish')
    or p_revision is null or p_revision not between 1 and 100000
    or (p_device is not null and p_device !~ '^[A-Za-z0-9_-]{8,64}$') then
   raise exception 'Invalid round' using errcode='22023';
 end if;
 insert into public.dlg_round_sessions as s
    (run,device,owner_id,game,course,mode,hole,reached,after_hole,played,outcome,revision,live_status)
 values(p_run,p_device,auth.uid(),p_game,p_course,p_mode,p_hole,p_reached,p_after,p_played,
    case when p_outcome='paused' then 'open' else p_outcome end,p_revision,
    case when p_outcome='open' then case when auth.uid() is null then 'guest' else 'member' end end)
 on conflict (run) do update set
    live_status=excluded.live_status,seen_at=now(),revision=excluded.revision,hole=excluded.hole,
    reached=s.reached | excluded.reached,after_hole=excluded.after_hole,
    played=greatest(s.played,excluded.played),outcome=excluded.outcome,
    owner_id=coalesce(s.owner_id,excluded.owner_id)
 where s.outcome='open' and excluded.revision>s.revision
   and s.device is not distinct from excluded.device and s.course=excluded.course
   and s.mode=excluded.mode and s.game=excluded.game
   and (s.owner_id is null or excluded.owner_id is null or s.owner_id=excluded.owner_id);
 -- Rolling cleanup on new rounds, including the first round after inactivity.
 if p_revision=1 then
   delete from public.dlg_round_sessions where seen_at < now()-interval '31 days';
 end if;
end $$;
revoke all on function public.dlg_round_snapshot(uuid,text,text,text,text,int,int,boolean,int,text,int) from public;
grant execute on function public.dlg_round_snapshot(uuid,text,text,text,text,int,int,boolean,int,text,int) to anon,authenticated;

create or replace function public.dlg_admin_rounds(p_days int default 7,p_exclude boolean default true,
  p_game text default '',p_course text default '',p_mode text default '')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
 me uuid:=auth.uid();
 roleinfo jsonb;
 today date:=(now() at time zone 'America/New_York')::date;
 answer jsonb;
begin
 select to_jsonb(w) into roleinfo from public.admin_whoami() w;
 if me is null or (roleinfo->>'admin')::boolean is not true or coalesce((roleinfo->>'banned')::boolean,false) then
   raise exception 'admin only' using errcode='42501';
 end if;
 if p_days is null or p_days not in (1,7,30) then raise exception 'Invalid period' using errcode='22023';end if;
 with mine as (
   select device from public.dlg_round_sessions where owner_id=me and device is not null
   union select visitor_id from public.game_events where user_id=me and visitor_id<>'anon'
     and created_at>=(today-29)::timestamp at time zone 'America/New_York'
 ), period as materialized (
   select game,course,mode,hole,reached,after_hole,played,seen_at,
     case when outcome='open' and seen_at<now()-interval '15 minutes' then 'quiet' else outcome end as reason
   from public.dlg_round_sessions s
   where started_at>=(today-p_days+1)::timestamp at time zone 'America/New_York'
     and (not coalesce(p_exclude,true) or (owner_id is distinct from me and not exists
          (select 1 from mine m where s.device=m.device)))
 ), filtered as materialized (
   select * from period where (p_game='' or game=p_game) and (p_course='' or course=p_course)
    and (p_mode='' or mode=p_mode)
 ), closed as (
   select * from filtered where reason<>'open'
 ), perhole as (
   select n as hole,count(*) as reached,
     count(*) filter(where n=f.hole and reason='quit') as quits,
     count(*) filter(where n=f.hole and reason='switch') as switches,
     count(*) filter(where n=f.hole and reason='quiet') as quiet,
     count(*) filter(where n=f.hole and reason in ('quit','switch','quiet') and after_hole) as between_holes,
     round(avg(played) filter(where n=f.hole and reason in ('quit','switch','quiet'))) as avg_exit
   from filtered f cross join generate_series(1,30) as g(n)
   where mode<>'range' and (f.reached & (1 << (n-1)))<>0 group by n
 ), recent as (
   select game,course,mode,hole,after_hole,played,reason,date_trunc('minute',seen_at) as observed
   from filtered order by seen_at desc limit 12
 )
 select jsonb_build_object(
   'options', coalesce((select jsonb_agg(distinct jsonb_build_array(game,course,mode)) from period),'[]'::jsonb),
   'n',count(*),'open',count(*) filter(where reason='open'),
   'quit',count(*) filter(where reason='quit'),'switched',count(*) filter(where reason='switch'),
   'quiet',count(*) filter(where reason='quiet'),'finished',count(*) filter(where reason='finish'),
   'seconds',coalesce(sum(played),0),
   'avg', (select round(avg(played)) from closed),
   'median',(select round(percentile_cont(0.5) within group(order by played)) from closed),
   'avg_finish',(select round(avg(played)) from closed where reason='finish'),
   'avg_quit',(select round(avg(played)) from closed where reason='quit'),
   'holes',coalesce((select jsonb_agg(to_jsonb(ph) order by ph.hole) from perhole ph),'[]'::jsonb),
   'recent',coalesce((select jsonb_agg(to_jsonb(r) order by observed desc) from recent r),'[]'::jsonb)
 ) into answer from filtered;
 return answer;
end $$;
revoke all on function public.dlg_admin_rounds(int,boolean,text,text,text) from public,anon;
grant execute on function public.dlg_admin_rounds(int,boolean,text,text,text) to authenticated;
-- Only live activity is associated with a display name. History stays aggregated.
create or replace function public.dlg_admin_live(p_exclude boolean default true)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
 me uuid:=auth.uid();
 who jsonb;
 result jsonb;
begin
 select to_jsonb(w) into who from public.admin_whoami() w;
 if me is null or (who->>'admin')::boolean is not true or coalesce((who->>'banned')::boolean,false) then
   raise exception 'admin only' using errcode='42501';
 end if;
 with mine as (
   select device from public.dlg_round_sessions where p_exclude is distinct from false and owner_id=me and device is not null
   union select visitor_id from public.game_events where p_exclude is distinct from false and user_id=me and visitor_id<>'anon'
     and created_at >= ((now() at time zone 'America/New_York')::date-29)::timestamp at time zone 'America/New_York'
 ), recent as (
   select s.*,
     row_number() over(partition by
       case when s.live_status='member' then 'u:'||s.owner_id::text
            when s.device is not null then 'd:'||s.device else 'r:'||s.run::text end
       order by s.seen_at desc,s.started_at desc,s.run) as rn
   from public.dlg_round_sessions s
   where s.seen_at > now()-interval '60 seconds'
     and s.outcome='open' and s.live_status in ('guest','member')
     and (p_exclude is false or (s.owner_id is distinct from me and not exists
       (select 1 from mine m where s.device=m.device)))
 ), active as (
   select case when r.live_status='member' then nullif(p.username,'') end as username,
     r.game,r.course,r.mode,r.hole,r.after_hole,r.played,
     greatest(0,floor(extract(epoch from (now()-r.seen_at))))::int as age
   from recent r left join public.profiles p on r.live_status='member' and p.id=r.owner_id
   where r.rn=1
 )
 select coalesce(jsonb_agg(to_jsonb(a) order by lower(a.username) nulls last,a.course,a.mode,a.played desc),'[]'::jsonb)
 into result from active a;
 return result;
end $$;
revoke all on function public.dlg_admin_live(boolean) from public,anon;
grant execute on function public.dlg_admin_live(boolean) to authenticated;

notify pgrst,'reload schema';
commit;
