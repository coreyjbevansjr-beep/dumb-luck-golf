-- Quick Match only. No shared access to player cards or Classic balances.
begin;
create table if not exists public.dlg3d_ranks (
 player uuid primary key references public.profiles(id) on delete cascade,
 xp integer not null default 0 check(xp>=0)
);
create table if not exists public.dlg3d_rank_matches (
 player uuid references public.dlg3d_ranks(player) on delete cascade,
 ticket uuid not null,
 holes smallint not null check(holes in (1,3,9,18)),
 cpu boolean not null,
 started timestamptz not null default now(),
 finished timestamptz,
 change integer,
 primary key(player,ticket)
);
alter table public.dlg3d_ranks enable row level security;
alter table public.dlg3d_rank_matches enable row level security;
revoke all on public.dlg3d_ranks,public.dlg3d_rank_matches from public,anon,authenticated;

create or replace function public.dlg3d_rank(
 p_action text default 'read', p_ticket uuid default null, p_holes integer default null,
 p_cpu boolean default null, p_card int[] default null, p_rival int[] default null, p_marks int[] default null
) returns jsonb language plpgsql security definer set search_path='' as $rank$
declare
 me uuid:=auth.uid();
 m public.dlg3d_rank_matches%rowtype;
 points integer;
 diff integer;
 delta integer;
begin
 if me is null or not exists(select 1 from public.profiles where id=me and nullif(username,'') is not null)
 or exists(select 1 from public.admin_whoami() w where coalesce((to_jsonb(w)->>'banned')::boolean,false))
 then raise exception 'A player profile is required'; end if;

 if p_action='read' then
  select xp into points from public.dlg3d_ranks where player=me;
  return jsonb_build_object('xp',coalesce(points,0));
 end if;
 if p_ticket is null or p_holes is null or p_holes not in (1,3,9,18) or p_cpu is null
 then raise exception 'Invalid match'; end if;
 if p_action='start' then
  insert into public.dlg3d_ranks(player) values(me) on conflict do nothing;
 end if;
 -- Serialize two tabs finishing at once and make network retries idempotent.
 select xp into strict points from public.dlg3d_ranks where player=me for update;
 if p_action='start' then
  insert into public.dlg3d_rank_matches(player,ticket,holes,cpu)
   values(me,p_ticket,p_holes,p_cpu) on conflict do nothing;
 end if;
 select * into strict m from public.dlg3d_rank_matches where player=me and ticket=p_ticket;
 if m.holes<>p_holes or m.cpu<>p_cpu then raise exception 'Ticket mismatch'; end if;
 if p_action='start' or m.finished is not null then
  return jsonb_build_object('xp',points,'change',m.change);
 end if;
 if p_action is distinct from 'finish' or p_card is null or p_rival is null
 or array_ndims(p_card)<>1 or array_ndims(p_rival)<>1
 or cardinality(p_card)<>m.holes or cardinality(p_rival)<>m.holes
 or exists(select from unnest(p_card||p_rival) n where n is null or n not between 1 and 10)
 then raise exception 'Incomplete scorecard'; end if;
 select (select sum(n) from unnest(p_rival) n)-(select sum(n) from unnest(p_card) n) into diff;
 if diff=0 then
  if p_marks is null or array_ndims(p_marks)<>1 or cardinality(p_marks)<>2 or array_lower(p_marks,1)<>1
  or exists(select from unnest(p_marks) n where n is null or n not between -2 and 100000)
  then raise exception 'Playoff required'; end if;
  diff:=(case when p_marks[2]<0 then 100001 else p_marks[2] end)
       -(case when p_marks[1]<0 then 100001 else p_marks[1] end);
 end if;
 delta:=greatest(-points,m.holes*(case when diff>0 then 25 when diff<0 then -15 else 0 end));
 update public.dlg3d_ranks set xp=points+delta where player=me;
 update public.dlg3d_rank_matches set finished=now(),change=delta where player=me and ticket=p_ticket;
 return jsonb_build_object('xp',points+delta,'change',delta);
end
$rank$;
revoke all on function public.dlg3d_rank(text,uuid,integer,boolean,int[],int[],int[]) from public,anon;
grant execute on function public.dlg3d_rank(text,uuid,integer,boolean,int[],int[],int[]) to authenticated;
notify pgrst,'reload schema';
commit;
