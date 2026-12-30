-- Two additions to the admin page.
-- 1. A plain counter of everyone who opens the site, also those who did not agree to visit statistics. It holds numbers only: a day, a source, a country, a type of device and how many. No visitor number, no page, nothing that points to one person, and nothing is stored on the visitor's device.
-- 2. What the visits of those who agreed say about coming back, the first and the last page, and the way through the site.
create table public.opens (
  day date not null default (now() at time zone 'UTC')::date,
  kind text not null check (kind in ('open', 'human', 'yes', 'no', 'tour', 'tourend', 'tourskip', 'wall', 'signin')),
  source text not null check (source ~ '^[a-z0-9.-]{1,80}$'),
  country text not null check (country ~ '^([A-Z]{2}|\?\?)$'),
  device text not null check (device in ('phone', 'tablet', 'computer')),
  bot boolean not null,
  n integer not null default 1,
  primary key (day, kind, source, country, device, bot)
);
alter table public.opens enable row level security;
revoke all on public.opens from anon, authenticated;
grant all on public.opens to service_role;

-- Anyone may add one to a counter, and do nothing else. Above 200,000 a day, or 3,000 different rows a day, nothing more is counted, so nobody can fill the database.
create function public.count_open(kind text, source text default 'direct', country text default null, device text default 'computer', bot boolean default false) returns void language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  d date := (now() at time zone 'UTC')::date;
  k text := count_open.kind;
  s text := case when count_open.source ~ '^[a-z0-9.-]{1,80}$' then count_open.source else 'other' end;
  c text := case when count_open.country ~ '^[A-Z]{2}$' then count_open.country else '??' end;
  v text := case when count_open.device in ('phone', 'tablet', 'computer') then count_open.device else 'computer' end;
  b boolean := coalesce(count_open.bot, false);
begin
  if k is null or k not in ('open', 'human', 'yes', 'no', 'tour', 'tourend', 'tourskip', 'wall', 'signin') then return; end if;
  if (select coalesce(sum(o.n), 0) from public.opens o where o.day = d) >= 200000 then return; end if;
  if (select count(*) from public.opens o where o.day = d) >= 3000 then s := 'other'; c := '??'; end if;
  insert into public.opens as o (day, kind, source, country, device, bot) values (d, k, s, c, v, b)
    on conflict (day, kind, source, country, device, bot) do update set n = o.n + 1;
end $$;
revoke execute on function public.count_open(text, text, text, text, boolean) from public;
grant execute on function public.count_open(text, text, text, text, boolean) to anon, authenticated;

create function public.admin_more(days integer default 30) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d integer := least(greatest(coalesce(days, 30), 1), 365);
  today date := (now() at time zone 'UTC')::date;
  since timestamptz := now() - make_interval(days => d);
  res jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  with o as (select * from public.opens where day > today - d),
  o0 as (select * from public.opens where day > today - 2 * d and day <= today - d),
  v as (select * from public.visits where at >= since),
  -- one visit: everything in one tab
  s as (select session, visitor, min(at) as t0, sum(seconds) as secs, count(*) as pages, (array_agg(page order by at, id))[1] as first_page, (array_agg(page order by at desc, id desc))[1] as last_page, (array_agg(device))[1] as device, (array_agg(source order by at, id))[1] as source from v group by session, visitor),
  p as (select visitor, count(*) as visits, sum(secs) as secs, count(distinct t0::date) as active from s group by visitor),
  f as (select visitor, min(at) as first_at from public.visits group by visitor),
  step as (select page as a, lead(page) over (partition by session order by at, id) as b from v)
  select jsonb_build_object(
    'all', (select coalesce(jsonb_agg(jsonb_build_array(kind, bot, k)), '[]') from (select kind, bot, sum(n) as k from o group by 1, 2) q),
    'was', (select coalesce(jsonb_agg(jsonb_build_array(kind, bot, k)), '[]') from (select kind, bot, sum(n) as k from o0 group by 1, 2) q),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(day, a, b, h) order by day), '[]') from (select day, sum(n) filter (where kind = 'open') as a, sum(n) filter (where kind = 'open' and bot) as b, sum(n) filter (where kind = 'human' and not bot) as h from o group by 1) q),
    'source', (select coalesce(jsonb_agg(jsonb_build_array(source, k) order by k desc), '[]') from (select source, sum(n) as k from o where kind = 'human' and not bot group by 1 order by 2 desc limit 14) q),
    'country', (select coalesce(jsonb_agg(jsonb_build_array(country, k) order by k desc), '[]') from (select country, sum(n) as k from o where kind = 'human' and not bot group by 1 order by 2 desc limit 14) q),
    'device', (select coalesce(jsonb_agg(jsonb_build_array(device, k) order by k desc), '[]') from (select device, sum(n) as k from o where kind = 'human' and not bot group by 1) q),
    'since', (select min(day) from public.opens),
    'people', jsonb_build_object(
      'n', (select count(*) from p),
      'back', (select count(*) from p join f using (visitor) where p.active > 1 or f.first_at < since),
      'visits', (select coalesce(round(avg(visits), 1), 0) from p),
      'visits_back', (select coalesce(round(avg(visits), 1), 0) from p where visits > 1),
      'secs', (select coalesce(round(avg(secs)), 0) from p),
      'session', (select coalesce(round(avg(secs)), 0) from s)),
    'times', (select coalesce(jsonb_agg(jsonb_build_array(k, c) order by k), '[]') from (select case when visits = 1 then 1 when visits = 2 then 2 when visits <= 5 then 3 when visits <= 10 then 6 else 11 end as k, count(*) as c from p group by 1) q),
    -- came back on the next day or later, within 7 and within 30 days, among those who first came long enough ago
    'kept', (select jsonb_build_object(
      'd1', (select jsonb_build_array(count(*) filter (where exists (select 1 from public.visits x where x.visitor = f.visitor and x.at::date > f.first_at::date and x.at < f.first_at + interval '2 days')), count(*)) from f where f.first_at >= since and f.first_at < now() - interval '2 days'),
      'd7', (select jsonb_build_array(count(*) filter (where exists (select 1 from public.visits x where x.visitor = f.visitor and x.at::date > f.first_at::date and x.at < f.first_at + interval '7 days')), count(*)) from f where f.first_at >= since - interval '7 days' and f.first_at < now() - interval '7 days'),
      'd30', (select jsonb_build_array(count(*) filter (where exists (select 1 from public.visits x where x.visitor = f.visitor and x.at::date > f.first_at::date and x.at < f.first_at + interval '30 days')), count(*)) from f where f.first_at >= since - interval '30 days' and f.first_at < now() - interval '30 days'))),
    -- first page: visits, how many left from it within 15 seconds, average seconds of the whole visit
    'enter', (select coalesce(jsonb_agg(jsonb_build_array(k, c, b, t) order by c desc), '[]') from (select first_page as k, count(*) as c, count(*) filter (where pages = 1 and secs < 15) as b, round(avg(secs)) as t from s group by 1 order by 2 desc limit 12) q),
    'leave', (select coalesce(jsonb_agg(jsonb_build_array(k, c, a) order by c desc), '[]') from (select last_page as k, count(*) as c, (select count(*) from v where v.page = s.last_page) as a from s group by 1 order by 2 desc limit 12) q),
    'steps', (select coalesce(jsonb_agg(jsonb_build_array(a, b, c) order by c desc), '[]') from (select a, b, count(*) as c from step where b is not null and a <> b group by 1, 2 order by 3 desc limit 12) q),
    'by_device', (select coalesce(jsonb_agg(jsonb_build_array(device, c, t, g, b)), '[]') from (select device, count(*) as c, round(avg(secs)) as t, round(avg(pages), 1) as g, count(*) filter (where pages = 1 and secs < 15) as b from s group by 1) q),
    'by_source', (select coalesce(jsonb_agg(jsonb_build_array(source, c, t, b) order by c desc), '[]') from (select source, count(*) as c, round(avg(secs)) as t, count(*) filter (where pages = 1 and secs < 15) as b from s group by 1 order by 2 desc limit 10) q)
  ) into res;
  return res;
end $$;
revoke execute on function public.admin_more(integer) from public, anon;
grant execute on function public.admin_more(integer) to authenticated;
