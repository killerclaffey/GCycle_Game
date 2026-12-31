-- Accounts, cloud saves, friends and group rides for a Supabase project (Postgres). Same rules as src/online/backend-local.js.
-- Not running anywhere yet. test/schema.sh checks it on a local Postgres. Live group ride messages: server/realtime.sql.
-- Email addresses stay in auth.users and are never copied here, so no rider can read another's.
create table public.profiles(id uuid primary key references auth.users on delete cascade,name text not null check(char_length(name) between 1 and 18),look jsonb not null default '{}' check(pg_column_size(look)<4000),code text not null unique default upper(substr(md5(gen_random_uuid()::text),1,8)));
-- a save holds everything, weight and FTP too, so only its owner ever reads it
create table public.saves(id uuid primary key references public.profiles on delete cascade,rev int not null,save jsonb not null check(pg_column_size(save)<500000),at timestamptz not null default now());
-- what friends may see. The rider's own game writes it, so treat it as a claim and not as proof
create table public.stats(id uuid primary key references public.profiles on delete cascade,stats jsonb not null check(pg_column_size(stats)<60000),at timestamptz not null default now());
create table public.friends(a uuid not null references public.profiles on delete cascade,b uuid not null references public.profiles on delete cascade,ok boolean not null default false,primary key(a,b),check(a<>b));
create unique index friends_pair on public.friends(least(a,b),greatest(a,b));create index friends_b on public.friends(b);
create table public.groups(id uuid primary key default gen_random_uuid(),code text not null unique default upper(substr(md5(gen_random_uuid()::text),1,8)),host uuid not null references public.profiles on delete cascade,name text not null check(char_length(name) between 1 and 60),world text not null check(char_length(world)<40),route text check(char_length(route)<80),start timestamptz not null);
create table public.members("group" uuid not null references public.groups on delete cascade,"user" uuid not null references public.profiles on delete cascade,primary key("group","user"));create index members_user on public.members("user");

-- helpers run with the owner's rights, so a rule on a table can ask about that same table
create function public.is_friend(o uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.friends f where f.ok and (f.a=auth.uid() and f.b=o or f.b=auth.uid() and f.a=o))$$;
create function public.knows(o uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.friends f where f.a=auth.uid() and f.b=o or f.b=auth.uid() and f.a=o) or exists(select 1 from public.members m join public.members n on n."group"=m."group" where m."user"=auth.uid() and n."user"=o)$$;
create function public.in_group(g uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.members m where m."group"=g and m."user"=auth.uid())$$;

alter table public.profiles enable row level security;alter table public.saves enable row level security;alter table public.stats enable row level security;alter table public.friends enable row level security;alter table public.groups enable row level security;alter table public.members enable row level security;
revoke all on public.profiles,public.saves,public.stats,public.friends,public.groups,public.members from anon,authenticated;
grant select(id,name,look),insert(id,name,look),update(name,look) on public.profiles to authenticated;
grant select on public.saves to authenticated;
grant select,insert(id,stats),update(stats,at) on public.stats to authenticated;
grant select,delete on public.friends to authenticated;
grant select,delete on public.groups to authenticated;grant select,delete on public.members to authenticated;

create policy see on public.profiles for select to authenticated using(id=(select auth.uid()) or public.knows(id));
create policy make on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy edit on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy see on public.saves for select to authenticated using(id=(select auth.uid()));
create policy see on public.stats for select to authenticated using(id=(select auth.uid()) or public.is_friend(id));
create policy make on public.stats for insert to authenticated with check(id=(select auth.uid()));
create policy edit on public.stats for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy see on public.friends for select to authenticated using((select auth.uid()) in(a,b));
create policy drop_ on public.friends for delete to authenticated using((select auth.uid()) in(a,b));
create policy see on public.groups for select to authenticated using(public.in_group(id));
create policy drop_ on public.groups for delete to authenticated using(host=(select auth.uid()));
create policy see on public.members for select to authenticated using(public.in_group("group"));
create policy leave on public.members for delete to authenticated using("user"=(select auth.uid()));

-- everything that needs a code or a check goes through one of these
create function public.my_code() returns text language sql stable security definer set search_path='' as $$select code from public.profiles where id=auth.uid()$$;
create function public.push_save(s jsonb,r int) returns int language plpgsql security definer set search_path='' as $$declare n int;begin
 if r=0 then insert into public.saves(id,rev,save) values(auth.uid(),1,s) on conflict do nothing returning rev into n;
 else update public.saves set save=s,rev=rev+1,at=now() where id=auth.uid() and rev=r returning rev into n;end if;
 if n is null then raise exception 'conflict';end if;return n;end$$;
create function public.add_friend(c text) returns void language plpgsql security definer set search_path='' as $$declare o uuid;begin
 select id into o from public.profiles where code=upper(trim(c));if o is null then raise exception 'no-rider';end if;if o=auth.uid() then raise exception 'self';end if;
 update public.friends set ok=true where a=o and b=auth.uid();if not found then insert into public.friends(a,b) values(auth.uid(),o) on conflict do nothing;end if;end$$;
create function public.accept_friend(o uuid) returns void language sql security definer set search_path='' as $$update public.friends set ok=true where a=o and b=auth.uid()$$;
create function public.create_group(n text,w text,r text,s timestamptz) returns uuid language plpgsql security definer set search_path='' as $$declare g uuid;begin
 if(select count(*) from public.groups where host=auth.uid())>=20 then raise exception 'too-many';end if;
 insert into public.groups(host,name,world,route,start) values(auth.uid(),n,w,r,s) returning id into g;insert into public.members values(g,auth.uid());return g;end$$;
create function public.join_group(c text) returns uuid language plpgsql security definer set search_path='' as $$declare g uuid;begin
 select id into g from public.groups where code=upper(trim(c)) for update;if g is null then raise exception 'no-group';end if;
 if not exists(select 1 from public.members where "group"=g and "user"=auth.uid()) then if(select count(*) from public.members where "group"=g)>=20 then raise exception 'full';end if;insert into public.members values(g,auth.uid());end if;return g;end$$;
revoke execute on all functions in schema public from public,anon;grant execute on all functions in schema public to authenticated;
