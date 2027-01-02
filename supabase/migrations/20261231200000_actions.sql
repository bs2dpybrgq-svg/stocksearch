-- What visitors who agreed to statistics do on the way to an account: a first useful action, a saved company, an offer of an account that was shown or turned down, a sign-up that was started or finished.
-- Only the day is kept, not the time. A finished sign-up has no visitor number at all, so it can not be matched to an account.
create table public.actions (
  id bigint generated always as identity primary key,
  day date not null default (now() at time zone 'UTC')::date,
  visitor uuid,
  kind text not null check (kind in ('first', 'save', 'shown', 'no', 'start', 'done')),
  place text not null default 'own' check (place in ('tour', 'saved', 'finder', 'back', 'list', 'page', 'own')),
  check ((kind = 'done') = (visitor is null))
);
create index actions_day on public.actions (day, kind);
alter table public.actions enable row level security;
revoke all on public.actions from anon, authenticated;
grant all on public.actions to service_role;
-- Visitors can add a row and nothing else, and the server sets the day.
grant insert (visitor, kind, place) on public.actions to anon, authenticated;
create policy "add an action" on public.actions for insert to anon, authenticated with check (true);

-- Rows above these limits are dropped without an error, so one person can not fill the database.
create function public.limit_actions() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'UTC')::date;
begin
  if (select count(*) from (select 1 from public.actions a where a.day = today limit 20000) q) >= 20000
    or (new.visitor is not null and (select count(*) from (select 1 from public.actions a where a.day = today and a.visitor = new.visitor limit 100) q) >= 100)
    or (new.visitor is null and (select count(*) from (select 1 from public.actions a where a.day = today and a.kind = 'done' limit 1000) q) >= 1000)
  then return null; end if;
  return new;
end $$;
revoke execute on function public.limit_actions() from public, anon, authenticated;
create trigger limit_actions before insert on public.actions for each row execute function public.limit_actions();

-- Totals for the admin page, for the chosen period and for the one before it. No visitor numbers leave the database.
create function public.admin_actions(days integer default 30) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d integer := least(greatest(coalesce(days, 30), 1), 365);
  today date := (now() at time zone 'UTC')::date;
  res jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  with a as (select x.kind, x.place, x.visitor, (x.day > today - d) as cur from public.actions x where x.day > today - 2 * d),
  -- people, not presses. A finished sign-up has no visitor number, so its rows are counted
  k as (select a.cur, a.kind, case when a.kind = 'done' then count(*) else count(distinct a.visitor) end as people, count(*) as times from a group by a.cur, a.kind),
  p as (select a.place, count(*) filter (where a.kind = 'shown') as shown, count(*) filter (where a.kind = 'no') as nos, count(*) filter (where a.kind = 'start') as starts, count(*) filter (where a.kind = 'done') as dones from a where a.cur group by a.place),
  f as (select v.visitor, min(v.at) as first_at from public.visits v group by v.visitor),
  r as (select f.first_at, (f.first_at >= now() - make_interval(days => d + 7)) as cur, exists (select 1 from public.visits x where x.visitor = f.visitor and x.at::date > f.first_at::date and x.at < f.first_at + interval '7 days') as came from f where f.first_at < now() - interval '7 days' and f.first_at >= now() - make_interval(days => 2 * d + 7))
  select jsonb_build_object(
    'since', (select min(x.day) from public.actions x),
    'now', (select coalesce(jsonb_object_agg(k.kind, jsonb_build_array(k.people, k.times)), '{}'::jsonb) from k where k.cur),
    'was', (select coalesce(jsonb_object_agg(k.kind, jsonb_build_array(k.people, k.times)), '{}'::jsonb) from k where not k.cur),
    'visitors', (select jsonb_build_array(count(distinct v.visitor) filter (where v.at >= now() - make_interval(days => d)), count(distinct v.visitor) filter (where v.at < now() - make_interval(days => d))) from public.visits v where v.at >= now() - make_interval(days => 2 * d)),
    'places', (select coalesce(jsonb_agg(jsonb_build_array(p.place, p.shown, p.nos, p.starts, p.dones) order by p.shown desc, p.place), '[]'::jsonb) from p),
    'back7', (select jsonb_build_array(count(*) filter (where r.cur and r.came), count(*) filter (where r.cur), count(*) filter (where not r.cur and r.came), count(*) filter (where not r.cur)) from r)
  ) into res;
  return res;
end $$;
revoke execute on function public.admin_actions(integer) from public, anon;
grant execute on function public.admin_actions(integer) to authenticated;
