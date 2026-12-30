-- Anyone may add a visit, so one person could fill the database with rows. Rows above these limits are dropped without an error.
-- The busiest so far (2026-12-30): 17 visits in a minute from everyone, and 50 in one session.
create function public.limit_visits() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from (select 1 from public.visits where at > now() - interval '1 minute' limit 300) q) >= 300
    or (select count(*) from (select 1 from public.visits where visitor = new.visitor and at > now() - interval '1 hour' limit 300) q) >= 300
    or (select count(*) from (select 1 from public.visits where at > now() - interval '1 day' limit 20000) q) >= 20000
  then return null; end if;
  return new;
end $$;
revoke execute on function public.limit_visits() from public, anon, authenticated;
create trigger limit_visits before insert on public.visits for each row execute function public.limit_visits();

-- New tables and functions start closed. A migration has to open each one on purpose.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;
