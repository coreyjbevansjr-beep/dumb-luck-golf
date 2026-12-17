-- Private 3D invitations. Only accepted friends in the clubhouse can see each other.
-- The game sends a short-lived public key and ciphertext. No room link, mic, or e-mail goes here.
begin;
create table if not exists public.dlg3d_lobby (
 player uuid primary key references public.profiles(id) on delete cascade,
 pub text not null,
 seen timestamptz not null
);
create table if not exists public.dlg3d_invite (
 sender uuid not null references public.profiles(id) on delete cascade,
 recipient uuid not null references public.profiles(id) on delete cascade,
 src text not null, dst text not null, packet text not null,
 sent timestamptz not null default now(),
 primary key(sender,recipient)
);
alter table public.dlg3d_lobby enable row level security;
alter table public.dlg3d_invite enable row level security;
revoke all on public.dlg3d_lobby,public.dlg3d_invite from public,anon,authenticated;
create index if not exists dlg3d_invite_in on public.dlg3d_invite(recipient);
create index if not exists dlg3d_invite_age on public.dlg3d_invite(sent);
create index if not exists dlg3d_lobby_age on public.dlg3d_lobby(seen);

create or replace function public.dlg3d_club(p_key text, p_action text default 'check',
 p_peer uuid default null, p_dst text default null, p_packet text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); outbox jsonb;
begin
 if me is null or p_key is null or p_key !~ '^B[A-Za-z0-9+/]{86}=$'
   or not exists(select 1 from public.profiles where id=me and nullif(username,'') is not null)
   or exists(select 1 from public.admin_whoami() w where coalesce((to_jsonb(w)->>'banned')::boolean,false))
 then raise exception 'Sign in required' using errcode='42501'; end if;
 if p_action in ('leave','busy') then
  delete from public.dlg3d_lobby where player=me and pub=p_key;
  if p_action='leave' then delete from public.dlg3d_invite where sender=me and src=p_key; end if;
  return '[]'::jsonb;
 elsif p_action='dismiss' then
  delete from public.dlg3d_invite where sender=p_peer and recipient=me and dst=p_key;
  return '[]'::jsonb;
 elsif p_action='send' then
  if p_peer is null or p_peer=me or p_packet is null or length(p_packet) not between 80 and 768
   or p_packet !~ '^[a-zA-Z0-9+/]+=*$'
   or not exists(select 1 from public.friendships f where f.status='accepted' and
    ((f.requester=me and f.addressee=p_peer) or (f.addressee=me and f.requester=p_peer)))
   or not exists(select 1 from public.dlg3d_lobby l where l.player=p_peer and l.pub=p_dst and l.seen>now()-interval '45 seconds')
  then raise exception 'Friend unavailable' using errcode='42501'; end if;
  insert into public.dlg3d_invite(sender,recipient,src,dst,packet,sent) values(me,p_peer,p_key,p_dst,p_packet,now())
   on conflict(sender,recipient) do update set src=excluded.src,dst=excluded.dst,packet=excluded.packet,sent=now()
    where public.dlg3d_invite.sent<now()-interval '8 seconds';
  if not found then raise exception 'Invite already sent'; end if;
  return '[]'::jsonb;
 elsif p_action='check' then
  insert into public.dlg3d_lobby(player,pub,seen) values(me,p_key,now())
   on conflict(player) do update set pub=excluded.pub,seen=now()
   where public.dlg3d_lobby.pub<>p_key or public.dlg3d_lobby.seen<now()-interval '8 seconds';
 elsif p_action is distinct from 'list' then raise exception 'Unknown action'; end if;
 delete from public.dlg3d_lobby where seen<now()-interval '45 seconds';
 delete from public.dlg3d_invite where sent<now()-interval '3 minutes';
 with friends as (
   select case when f.requester=me then f.addressee else f.requester end as other
   from public.friendships f where f.status='accepted' and me in (f.requester,f.addressee)
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',other,'name',p.username,'key',l.pub,
   'src',i.src,'packet',i.packet)), '[]'::jsonb)
 into outbox from friends join public.profiles p on p.id=other
 left join public.dlg3d_lobby l on l.player=other and l.seen>now()-interval '45 seconds'
 left join public.dlg3d_invite i on i.recipient=me and i.sender=other and i.dst=p_key and i.sent>now()-interval '3 minutes'
 where l.pub is not null or i.packet is not null;
 return outbox;
end $$;
revoke all on function public.dlg3d_club(text,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.dlg3d_club(text,text,uuid,text,text) to authenticated;
commit;
