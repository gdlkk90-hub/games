-- Installed in Aetheris TD. Auth is Supabase-managed; no forced accounts.
create table public.aetheris_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check(char_length(display_name) between 3 and 24 and display_name ~ '^[A-Za-z0-9 _-]+$'),
 created_at timestamptz not null default now()
);
alter table public.aetheris_profiles enable row level security;
revoke all on public.aetheris_profiles from public,anon,authenticated;
grant select,insert on public.aetheris_profiles to authenticated;
grant update(display_name) on public.aetheris_profiles to authenticated;
grant select,insert,update,delete on public.aetheris_profiles to service_role;
create policy aetheris_profile_read on public.aetheris_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy aetheris_profile_create on public.aetheris_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy aetheris_profile_edit on public.aetheris_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);