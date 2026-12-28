-- Visit statistics (only from visitors who agreed) and an admin page that only listed admins can read.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
create table public.visits (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  visitor uuid not null,
  session uuid not null,
  page text not null check (page ~ '^[a-z0-9-]{1,40}$'),
  seconds integer not null default 0 check (seconds between 0 and 7200),
  device text not null check (device in ('phone', 'tablet', 'computer')),
  source text not null default 'direct' check (source ~ '^[a-z0-9.-]{1,80}$'),
  country text check (country ~ '^[A-Z]{2}$')
);
create index visits_at on public.visits (at);
create index visits_visitor on public.visits (visitor, at);

alter table public.admins enable row level security;
alter table public.visits enable row level security;
revoke all on public.admins, public.visits from anon, authenticated;
grant all on public.admins, public.visits to service_role;
-- Visitors can add a row and nothing else: no reading, changing or deleting, and the server sets the time.
grant insert (visitor, session, page, seconds, device, source, country) on public.visits to anon, authenticated;
create policy "add a visit" on public.visits for insert to anon, authenticated with check (true);

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Totals only. No visitor ids, emails or single visits leave the database.
create function public.admin_stats(days integer default 30) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d integer := least(greatest(coalesce(days, 30), 1), 365);
  since timestamptz := now() - make_interval(days => d);
  res jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  with v as (select * from public.visits where at >= since),
  s as (select session, visitor, sum(seconds) as secs, min(at) as t0, (array_agg(page order by at desc, id desc))[1] as last_page from v group by session, visitor),
  p as (select visitor, count(distinct at::date) as active_days, max(at) as last_at from v group by visitor),
  first_seen as (select visitor, min(at) as f from public.visits group by visitor),
  old_enough as (select f.visitor, f.f from first_seen f where f.f >= since and f.f < now() - interval '7 days')
  select jsonb_build_object(
    'days', d,
    'users', (select count(*) from auth.users),
    'new_users', (select count(*) from auth.users where created_at >= since),
    'visitors', (select count(*) from p),
    'new_visitors', (select count(*) from first_seen where f >= since),
    'sessions', (select count(*) from s),
    'returning', (select count(*) from p where active_days > 1),
    'cohort', (select count(*) from old_enough),
    'kept', (select count(*) from old_enough o where exists (select 1 from public.visits x where x.visitor = o.visitor and x.at >= o.f + interval '7 days')),
    'avg_session', (select coalesce(round(avg(secs)), 0) from s),
    'avg_visitor', (select coalesce(round(avg(t)), 0) from (select sum(secs) as t from s group by visitor) q),
    'by_day', (select coalesce(jsonb_agg(jsonb_build_array(day, n) order by day), '[]') from (select at::date as day, count(distinct visitor) as n from v group by 1) q),
    'signups', (select coalesce(jsonb_agg(jsonb_build_array(day, n) order by day), '[]') from (select created_at::date as day, count(*) as n from auth.users where created_at >= since group by 1) q),
    'device', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select device as k, count(distinct visitor) as n from v group by 1) q),
    'source', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select source as k, count(distinct visitor) as n from v group by 1 order by 2 desc limit 12) q),
    'country', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select coalesce(country, '??') as k, count(distinct visitor) as n from v group by 1 order by 2 desc limit 12) q),
    'pages', (select coalesce(jsonb_agg(jsonb_build_array(k, n, t) order by n desc), '[]') from (select page as k, count(*) as n, round(avg(seconds)) as t from v group by 1 order by 2 desc limit 15) q),
    'left_on', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (
      select s.last_page as k, count(*) as n from s join p on p.visitor = s.visitor
      where p.last_at < now() - interval '7 days' and s.t0 = (select max(s2.t0) from s s2 where s2.visitor = s.visitor) group by 1 order by 2 desc limit 12) q)
  ) into res;
  return res;
end $$;
revoke execute on function public.admin_stats(integer) from public, anon;
grant execute on function public.admin_stats(integer) to authenticated;
