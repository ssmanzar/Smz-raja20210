-- =====================================================================
-- RAJA PharmaCare ERP - Supabase schema
-- Supabase Dashboard > SQL Editor > New query > paste > RUN (poora ek hi baar)
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

-- ---------- 1) Users / rights (har login user ka profile) ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text unique not null,
  name       text not null,
  email      text,
  phone      text,
  role       text not null,
  dept       text,
  status     text not null default 'Active',
  perms      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- 2) Saara business data (employees, attendance, payroll, sales,
--                inventory, customers, purchase ...) ----------
create table if not exists public.app_data (
  key        text primary key,            -- e.g. tbl:employeeBody, arr:inventoryData
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

-- ---------- 3) Helper functions (RLS recursion se bachne ke liye) ----------
create or replace function public.is_active_user() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'Active');
$$;

create or replace function public.is_super_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and status = 'Active' and role = 'Super Admin');
$$;

-- ---------- 4) Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.app_data enable row level security;

drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_insert on public.profiles;
drop policy if exists profiles_update on public.profiles;
drop policy if exists profiles_delete on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_active_user());
create policy profiles_insert on public.profiles for insert to authenticated
  with check (public.is_super_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());
create policy profiles_delete on public.profiles for delete to authenticated
  using (public.is_super_admin());

drop policy if exists app_data_all on public.app_data;
create policy app_data_all on public.app_data for all to authenticated
  using (public.is_active_user()) with check (public.is_active_user());

-- ---------- 5) Super Admin ke liye password reset / user delete ----------
create or replace function public.admin_set_password(target uuid, new_password text)
returns void language plpgsql security definer
set search_path = public, extensions, auth as $$
begin
  if not public.is_super_admin() then raise exception 'Not allowed'; end if;
  if length(new_password) < 6 then raise exception 'Password must be at least 6 characters'; end if;
  update auth.users
     set encrypted_password = crypt(new_password, gen_salt('bf')), updated_at = now()
   where id = target;
end $$;

create or replace function public.admin_delete_user(target uuid)
returns void language plpgsql security definer
set search_path = public, auth as $$
begin
  if not public.is_super_admin() then raise exception 'Not allowed'; end if;
  if target = auth.uid() then raise exception 'You cannot delete your own account'; end if;
  delete from auth.users where id = target;
end $$;

revoke all on function public.admin_set_password(uuid, text) from public, anon;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- ---------- 6) Realtime (ek laptop ki entry doosre par foran nazar aaye) ----------
do $$ begin
  alter publication supabase_realtime add table public.app_data;
exception when duplicate_object then null; end $$;

-- =====================================================================
-- 7) PEHLA SUPER ADMIN (sirf ek baar)
--    a) Dashboard > Authentication > Users > Add user > Create new user
--       Email: ssmanzar1+admin@gmail.com   Password: (apna mazboot password)
--       "Auto Confirm User" ON rakhein.
--    b) Phir yeh query run karein:
-- =====================================================================
-- insert into public.profiles (id, username, name, email, role, dept, status, perms)
-- select id, 'admin', 'Admin User', 'admin@pharmacare.com', 'Super Admin', 'Management', 'Active', '{}'::jsonb
--   from auth.users where email = 'ssmanzar1+admin@gmail.com';
