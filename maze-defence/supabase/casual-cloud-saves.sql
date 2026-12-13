-- Account-owned casual checkpoints. These are unverified and never eligible for ranked settlement.
create table public.aetheris_casual_saves(
 user_id uuid not null references auth.users(id) on delete cascade,
 slot text not null check(slot in ('abyss','endless','freeplay','sandbox')),
 checkpoint jsonb not null check(jsonb_typeof(checkpoint)='object' and checkpoint->>'slot'=slot and checkpoint->>'version'='1' and octet_length(checkpoint::text)<=524288),
 updated_at timestamptz not null default now(),
 primary key(user_id,slot)
);
alter table public.aetheris_casual_saves enable row level security;
revoke all on public.aetheris_casual_saves from public,anon,authenticated;
grant select,insert,update,delete on public.aetheris_casual_saves to authenticated;
create policy aetheris_saves_owner_select on public.aetheris_casual_saves for select to authenticated using((select auth.uid())=user_id);
create policy aetheris_saves_owner_insert on public.aetheris_casual_saves for insert to authenticated with check((select auth.uid())=user_id);
create policy aetheris_saves_owner_update on public.aetheris_casual_saves for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy aetheris_saves_owner_delete on public.aetheris_casual_saves for delete to authenticated using((select auth.uid())=user_id);
comment on table public.aetheris_casual_saves is 'Explicit casual checkpoint backups only; client-writable and unverified. Never read these as proof of ranked progression.';
