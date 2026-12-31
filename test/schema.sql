\set ON_ERROR_STOP 1
create role anon;create role authenticated;create schema auth;grant usage on schema auth,public to authenticated,anon;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('t.uid',true),'')::uuid$$;grant execute on function auth.uid() to authenticated,anon;
\i server/schema.sql
insert into auth.users values('00000000-0000-0000-0000-00000000000a'),('00000000-0000-0000-0000-00000000000b'),('00000000-0000-0000-0000-00000000000c');
create function public.t(n text,v boolean) returns text language plpgsql as $$begin if v is not true then raise exception 'FAIL %',n;end if;return 'ok   '||n;end$$;
create function public.no(q text) returns boolean language plpgsql as $$begin execute q;return false;exception when others then return true;end$$;
grant execute on function public.t,public.no to authenticated,anon;create table public.x(k text,v text);grant all on public.x to authenticated;
\pset tuples_only on
\pset format unaligned
\set A 00000000-0000-0000-0000-00000000000a
\set B 00000000-0000-0000-0000-00000000000b
\set C 00000000-0000-0000-0000-00000000000c
set role authenticated;
set t.uid=:'A';insert into public.profiles(id,name) values(:'A','Ann');insert into public.stats(id,stats) values(:'A','{"level":3}');select t('first save',push_save('{"x":1}',0)=1);select t('second save',push_save('{"x":2}',1)=2);select t('a stale device is refused',no('select public.push_save(''{}'',1)') and no('select public.push_save(''{}'',0)'));insert into public.x values('ann',my_code());
select t('no profile for someone else',no('insert into public.profiles(id,name) values(''00000000-0000-0000-0000-00000000000b'',''Fake'')'));select t('own code can not be picked',no('update public.profiles set code=''AAAA'''));
set t.uid=:'B';insert into public.profiles(id,name) values(:'B','Bo');select t('strangers are invisible',(select count(*)=1 from profiles) and (select count(*)=0 from saves) and (select count(*)=0 from stats));select t('codes are not readable',no('select code from public.profiles'));
select add_friend((select v from x where k='ann'));select t('a request shows no stats yet',(select count(*)=0 from stats));select t('you can not accept your own request',(select accept_friend(:'A')) is null and (select not ok from friends));select t('or force it',no('update public.friends set ok=true') and no('insert into public.friends values(''00000000-0000-0000-0000-00000000000b'',''00000000-0000-0000-0000-00000000000c'',true)'));
set t.uid=:'A';select accept_friend(:'B');select t('accepted',(select ok from friends));select create_group('Ann''s ride','hub','loop',now()) as g \gset
insert into public.x select 'group',code from public.groups;
set t.uid=:'B';select t('friends see stats, never the save',(select count(*)=1 from stats) and (select count(*)=0 from saves));select t('groups are hidden until you join',(select count(*)=0 from groups));select t('joining needs the code',no(format('insert into public.members values(%L,%L)',:'g',:'B')) and no('select public.join_group(''nope'')'));select t('joined',join_group((select v from x where k='group'))=:'g');select t('members are listed',(select count(*)=2 from members));
delete from public.groups;select t('only the host can cancel',(select count(*)=1 from groups));
set t.uid=:'C';insert into public.profiles(id,name) values(:'C','Cy');select t('outsiders see none of it',(select count(*)=0 from friends) and (select count(*)=0 from groups) and (select count(*)=0 from members) and (select count(*)=1 from profiles));
reset role;set role anon;set t.uid='';select t('nothing without signing in',no('select * from public.profiles') and no('select public.my_code()') and no('select public.join_group(''x'')'));
reset role;delete from auth.users where id=:'A';select t('deleting an account removes everything of theirs',(select count(*)=0 from saves) and (select count(*)=0 from stats) and (select count(*)=0 from friends) and (select count(*)=0 from groups) and (select count(*)=0 from members));
