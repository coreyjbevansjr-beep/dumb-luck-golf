-- Dumb Luck Golf • Daily Hole v1. No changes to Classic scores, users or policies.
begin;
create table if not exists public.dlg3d_daily_round (
  played_on date not null,
  player uuid not null references public.profiles(id) on delete cascade,
  layout text not null,
  ticket uuid unique,
  started_at timestamptz not null,
  best int check(best between 1 and 200),
  finished_at timestamptz,
  primary key (played_on, player)
);
alter table public.dlg3d_daily_round enable row level security;
revoke all on public.dlg3d_daily_round from public, anon, authenticated;
create index if not exists dlg3d_daily_top on public.dlg3d_daily_round(played_on, best, finished_at) where best is not null;

-- Same 90-hole sequence as the client. Postgres arrays count from one.
create or replace function public.dlg3d_daily_layout(d date)
returns text language sql immutable strict set search_path='' as $$
  select (array['countryclub:1:4','countryclub:2:3','countryclub:3:4','countryclub:4:5','countryclub:5:3','countryclub:6:4','countryclub:7:4','countryclub:8:4','countryclub:9:5','countryclub:10:4','countryclub:11:3','countryclub:12:5','countryclub:13:4','countryclub:14:3','countryclub:15:4','countryclub:16:4','countryclub:17:4','countryclub:18:5','concretejungle:1:4','concretejungle:2:3','concretejungle:3:4','concretejungle:4:5','concretejungle:5:4','concretejungle:6:3','concretejungle:7:4','concretejungle:8:4','concretejungle:9:5','concretejungle:10:4','concretejungle:11:3','concretejungle:12:5','concretejungle:13:4','concretejungle:14:4','concretejungle:15:3','concretejungle:16:4','concretejungle:17:5','concretejungle:18:4','coralcliffs:1:4','coralcliffs:2:3','coralcliffs:3:4','coralcliffs:4:5','coralcliffs:5:4','coralcliffs:6:3','coralcliffs:7:4','coralcliffs:8:4','coralcliffs:9:5','highroller:1:5','highroller:2:4','highroller:3:3','highroller:4:3','highroller:5:4','highroller:6:3','highroller:7:4','highroller:8:4','highroller:9:5','magnoliapines:1:4','magnoliapines:2:3','magnoliapines:3:4','magnoliapines:4:5','magnoliapines:5:3','magnoliapines:6:4','magnoliapines:7:4','magnoliapines:8:4','magnoliapines:9:5','magnoliapines:10:4','magnoliapines:11:3','magnoliapines:12:5','magnoliapines:13:4','magnoliapines:14:3','magnoliapines:15:4','magnoliapines:16:4','magnoliapines:17:4','magnoliapines:18:5','unfairgrounds:1:3','unfairgrounds:2:4','unfairgrounds:3:3','unfairgrounds:4:5','unfairgrounds:5:4','unfairgrounds:6:5','unfairgrounds:7:3','unfairgrounds:8:4','unfairgrounds:9:3','afterhours:1:4','afterhours:2:3','afterhours:3:5','afterhours:4:4','afterhours:5:3','afterhours:6:4','afterhours:7:4','afterhours:8:5','afterhours:9:3']::text[])[1+((((d-date '2026-12-16')::bigint*37-1)%90+90)%90)::int]
$$;
revoke all on function public.dlg3d_daily_layout(date) from public, anon, authenticated;

create or replace function public.dlg3d_daily_start(p_day date,p_layout text)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  u uuid:=auth.uid();
  token uuid:=gen_random_uuid();
  day_et date:=(now() at time zone 'America/New_York')::date;
begin
  if u is null or not exists(select 1 from public.profiles where id=u and nullif(trim(username),'') is not null)
    or exists(select 1 from public.admin_whoami() w where coalesce((to_jsonb(w)->>'banned')::boolean,false))
  then raise exception 'A player profile is required' using errcode='42501'; end if;
  if p_day is distinct from day_et or p_layout is distinct from public.dlg3d_daily_layout(day_et)
  then raise exception 'The daily hole has changed'; end if;
  insert into public.dlg3d_daily_round(played_on,player,layout,ticket,started_at)
  values(day_et,u,p_layout,token,clock_timestamp())
  on conflict(played_on,player) do update set ticket=excluded.ticket,started_at=excluded.started_at;
  return token;
end
$$;
revoke all on function public.dlg3d_daily_start(date,text) from public,anon,authenticated;
grant execute on function public.dlg3d_daily_start(date,text) to authenticated;

create or replace function public.dlg3d_daily_finish(p_ticket uuid,p_strokes integer)
returns integer language plpgsql security definer set search_path='' as $$
declare n integer;
begin
  if p_strokes is null or p_strokes not between 1 and 200 then raise exception 'Invalid score'; end if;
  if exists(select 1 from public.admin_whoami() w where coalesce((to_jsonb(w)->>'banned')::boolean,false))
  then raise exception 'Account unavailable' using errcode='42501'; end if;
  update public.dlg3d_daily_round r set ticket=null,
    finished_at=case when r.best is null or p_strokes<r.best then clock_timestamp() else r.finished_at end,
    best=least(r.best,p_strokes)
  where r.player=auth.uid() and r.ticket=p_ticket and r.played_on=(now() at time zone 'America/New_York')::date
    and r.layout=public.dlg3d_daily_layout(r.played_on)
    and r.started_at <= clock_timestamp()-interval '1 second'
  returning r.best into n;
  if n is null then raise exception 'Daily attempt missing or expired'; end if;
  return n;
end
$$;
revoke all on function public.dlg3d_daily_finish(uuid,integer) from public,anon,authenticated;
grant execute on function public.dlg3d_daily_finish(uuid,integer) to authenticated;

create or replace function public.dlg3d_daily_leaders(p_day date)
returns table(name text,strokes integer,place integer,layout text)
language sql stable security definer set search_path='' as $$
 select p.username::text,r.best,(rank() over(order by r.best))::integer,r.layout
 from public.dlg3d_daily_round r join public.profiles p on p.id=r.player
 where r.played_on=p_day and r.best is not null and nullif(trim(p.username),'') is not null
   and p_day=(now() at time zone 'America/New_York')::date
 order by r.best,r.finished_at,p.username limit 10
$$;
revoke all on function public.dlg3d_daily_leaders(date) from public,anon,authenticated;
grant execute on function public.dlg3d_daily_leaders(date) to anon, authenticated;
commit;
