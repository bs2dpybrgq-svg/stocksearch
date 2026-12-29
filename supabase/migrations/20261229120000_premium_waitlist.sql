-- People who want to hear when Premium opens. One row per account; each person sees and changes only their own.
create table public.premium_waitlist (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  billing text not null check (billing in ('year', 'month')),
  created_at timestamptz not null default now()
);
alter table public.premium_waitlist enable row level security;
revoke all on public.premium_waitlist from anon, authenticated;
-- The server fills in the account and the date, so neither can be sent by the visitor.
grant select, delete, insert (billing) on public.premium_waitlist to authenticated;
grant all on public.premium_waitlist to service_role;
create policy "read own place" on public.premium_waitlist for select to authenticated using ((select auth.uid()) = user_id);
create policy "join the list" on public.premium_waitlist for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "leave the list" on public.premium_waitlist for delete to authenticated using ((select auth.uid()) = user_id);

-- Totals only, for the admin page.
create function public.admin_waitlist() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select jsonb_build_object('total', count(*), 'year', count(*) filter (where billing = 'year'), 'month', count(*) filter (where billing = 'month')) from public.premium_waitlist);
end $$;
revoke execute on function public.admin_waitlist() from public, anon;
grant execute on function public.admin_waitlist() to authenticated;
