-- The admin page: who may open it, and what it shows.
-- Access goes by email address. The addresses are kept in this table only; they are never written in this repository, which is public.
-- Before: is_admin() read public.admins. After: only a confirmed address in public.admin_emails counts. The addresses are added by hand in the SQL editor, see README.
create table public.admin_emails (
  email text primary key check (email = lower(email) and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  added_at timestamptz not null default now()
);
alter table public.admin_emails enable row level security;
revoke all on public.admin_emails from anon, authenticated;
grant all on public.admin_emails to service_role;

-- The address must be confirmed, so nobody gets in by signing up with someone else's.
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u join public.admin_emails a on a.email = lower(u.email)
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
  );
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Everything on the page except the list of people. Totals only: visits carry a random number, and are never joined to an account.
create function public.admin_dash(days integer default 30) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d integer := least(greatest(coalesce(days, 30), 1), 365);
  since timestamptz := now() - make_interval(days => d);
  before timestamptz := now() - make_interval(days => 2 * d);
  res jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  with v as (select * from public.visits where at >= since),
  w as (select * from public.visits where at >= before and at < since),
  s as (select session, visitor, sum(seconds) as secs, count(*) as pages from v group by session, visitor),
  s0 as (select session, sum(seconds) as secs from w group by session),
  f as (select visitor, min(at) as first_at from public.visits group by visitor),
  cohort as (select visitor, date_trunc('week', first_at)::date as wk from f where first_at >= date_trunc('week', now()) - interval '7 weeks'),
  seen as (select distinct c.wk, c.visitor, ((date_trunc('week', x.at)::date - c.wk) / 7) as n from cohort c join public.visits x on x.visitor = c.visitor)
  select jsonb_build_object(
    'now', (select count(distinct visitor) from public.visits where at > now() - interval '10 minutes'),
    'users', jsonb_build_object(
      'total', (select count(*) from auth.users),
      'confirmed', (select count(*) from auth.users where email_confirmed_at is not null),
      'new', (select count(*) from auth.users where created_at >= since),
      'was', (select count(*) from auth.users where created_at >= before and created_at < since),
      'week', (select count(*) from auth.users where last_sign_in_at >= now() - interval '7 days'),
      'month', (select count(*) from auth.users where last_sign_in_at >= now() - interval '30 days'),
      'premium', (select count(*) from public.profiles where plan = 'premium'),
      'saved', (select count(*) from public.user_data where data <> '{}'::jsonb)),
    'visitors', jsonb_build_object('now', (select count(distinct visitor) from v), 'was', (select count(distinct visitor) from w)),
    'sessions', jsonb_build_object('now', (select count(*) from s), 'was', (select count(*) from s0)),
    'time', jsonb_build_object('now', (select coalesce(round(avg(secs)), 0) from s), 'was', (select coalesce(round(avg(secs)), 0) from s0), 'median', (select coalesce(round(percentile_cont(0.5) within group (order by secs)), 0) from s)),
    'pages', jsonb_build_object('now', (select coalesce(round(avg(pages), 1), 0) from s)),
    'engaged', (select count(distinct visitor) from s where secs >= 60 or pages >= 3),
    'bounced', (select count(*) from s where pages = 1 and secs < 15),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(day, n, m, t) order by day), '[]') from (select at::date as day, count(distinct visitor) as n, count(distinct session) as m, sum(seconds) as t from v group by 1) q),
    'joined', (select coalesce(jsonb_agg(jsonb_build_array(day, n) order by day), '[]') from (select created_at::date as day, count(*) as n from auth.users where created_at >= since group by 1) q),
    'hours', (select coalesce(jsonb_agg(jsonb_build_array(dow, h, n)), '[]') from (select extract(dow from at at time zone 'UTC')::int as dow, extract(hour from at at time zone 'UTC')::int as h, count(distinct session) as n from v group by 1, 2) q),
    'providers', (select coalesce(jsonb_agg(jsonb_build_array(provider, n) order by n desc), '[]') from (select provider, count(distinct user_id) as n from auth.identities group by 1) q),
    'weeks', (select coalesce(jsonb_agg(jsonb_build_array(wk, n, k) order by wk, n), '[]') from (select wk, n, count(*) as k from seen where n >= 0 group by 1, 2) q),
    'groups', (select coalesce(jsonb_agg(jsonb_build_array(g, n, t) order by n desc), '[]') from (select split_part(page, '-', 1) as g, count(*) as n, round(avg(seconds)) as t from v group by 1 order by 2 desc limit 14) q)
  ) into res;
  return res;
end $$;
revoke execute on function public.admin_dash(integer) from public, anon;
grant execute on function public.admin_dash(integer) to authenticated;

-- The people with an account: how and when they signed in. What they saved is never shown, only whether they saved anything. No IP addresses.
create function public.admin_people(find text default '', skip integer default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  q text := lower(trim(coalesce(find, '')));
  res jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  with m as (select u.* from auth.users u where q = '' or position(q in lower(coalesce(u.email, ''))) > 0)
  select jsonb_build_object('total', (select count(*) from m), 'rows', (select coalesce(jsonb_agg(r order by r_at desc), '[]') from (
    select u.created_at as r_at, jsonb_build_object(
      'email', u.email,
      'joined', u.created_at,
      'last', u.last_sign_in_at,
      'ok', u.email_confirmed_at is not null,
      'by', (select coalesce(jsonb_agg(distinct i.provider), '[]') from auth.identities i where i.user_id = u.id),
      'agent', (select x.user_agent from auth.sessions x where x.user_id = u.id order by coalesce(x.refreshed_at at time zone 'UTC', x.updated_at, x.created_at) desc limit 1),
      'plan', (select p.plan from public.profiles p where p.id = u.id),
      'saved', (select d.updated_at from public.user_data d where d.user_id = u.id and d.data <> '{}'::jsonb),
      'waits', exists (select 1 from public.premium_waitlist l where l.user_id = u.id)) as r
    from m u order by u.created_at desc offset greatest(coalesce(skip, 0), 0) limit 50) t)) into res;
  return res;
end $$;
revoke execute on function public.admin_people(text, integer) from public, anon;
grant execute on function public.admin_people(text, integer) to authenticated;

-- The list of addresses that may open the page: read it, add one, take one off. An admin cannot take off their own, so the list never becomes empty by mistake.
create function public.admin_access(act text default 'list', address text default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a text := lower(trim(coalesce(address, '')));
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if act = 'add' then insert into public.admin_emails (email) values (a) on conflict do nothing;
  elsif act = 'remove' then
    if a = (select lower(email) from auth.users where id = (select auth.uid())) then raise exception 'own address' using errcode = '22023'; end if;
    delete from public.admin_emails where email = a;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('email', e.email, 'at', e.added_at, 'in', exists (select 1 from auth.users u where lower(u.email) = e.email and u.email_confirmed_at is not null)) order by e.added_at, e.email), '[]') from public.admin_emails e);
end $$;
revoke execute on function public.admin_access(text, text) from public, anon;
grant execute on function public.admin_access(text, text) to authenticated;
