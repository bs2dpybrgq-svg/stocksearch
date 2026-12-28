-- Accounts for StockSearch: a plan per user and one private row of saved work.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  created_at timestamptz not null default now()
);
create table public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 200000),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_data enable row level security;

-- Users can read their plan but never change it. Only the server (payment webhook) can.
revoke all on public.profiles, public.user_data from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.user_data to authenticated;
grant all on public.profiles, public.user_data to service_role;

create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "own data" on public.user_data for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.on_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
revoke execute on function public.on_new_user() from public, anon, authenticated;
create trigger on_new_user after insert on auth.users for each row execute function public.on_new_user();

-- Lets a signed-in user delete their own account; the rows above go with it.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
