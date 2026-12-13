-- Casual snapshots are intentionally untrusted; never promote to verified tables.
create table public.aetheris_casual_battles(
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 device_id uuid not null,
 result jsonb not null check(jsonb_typeof(result)='object' and octet_length(result::text)<=4096),
 received_at timestamptz not null default now(),
 primary key(user_id,run_id)
);
create table public.aetheris_casual_progress(
 user_id uuid not null references auth.users(id) on delete cascade,
 device_id uuid not null,
 revision bigint not null check(revision>=0),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=131072),
 updated_at timestamptz not null default now(),
 primary key(user_id,device_id)
);
alter table public.aetheris_casual_battles enable row level security;
alter table public.aetheris_casual_progress enable row level security;
revoke all on public.aetheris_casual_battles,public.aetheris_casual_progress from public,anon,authenticated;
grant select,insert on public.aetheris_casual_battles to authenticated;
grant select,insert,update on public.aetheris_casual_progress to authenticated;
create policy casual_battles_read on public.aetheris_casual_battles for select to authenticated using((select auth.uid())=user_id);
create policy casual_battles_insert on public.aetheris_casual_battles for insert to authenticated with check((select auth.uid())=user_id);
create policy casual_progress_read on public.aetheris_casual_progress for select to authenticated using((select auth.uid())=user_id);
create policy casual_progress_insert on public.aetheris_casual_progress for insert to authenticated with check((select auth.uid())=user_id);
create policy casual_progress_update on public.aetheris_casual_progress for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create function public.aetheris_sync_casual(p_device uuid,p_revision bigint,p_snapshot jsonb,p_run uuid default null,p_result jsonb default null)
returns boolean language plpgsql security invoker set search_path='' as $sync$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Sign in required';end if;
 if (p_run is null)<>(p_result is null) then raise exception 'Incomplete run';end if;
 if p_run is not null then
  insert into public.aetheris_casual_battles(user_id,run_id,device_id,result) values(u,p_run,p_device,p_result)
  on conflict(user_id,run_id) do nothing;
 end if;
 insert into public.aetheris_casual_progress as cp(user_id,device_id,revision,snapshot) values(u,p_device,p_revision,p_snapshot)
 on conflict(user_id,device_id) do update set revision=excluded.revision,snapshot=excluded.snapshot,updated_at=now()
 where excluded.revision>cp.revision;
 return true;
end $sync$;
revoke all on function public.aetheris_sync_casual(uuid,bigint,jsonb,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.aetheris_sync_casual(uuid,bigint,jsonb,uuid,jsonb) to authenticated;
comment on table public.aetheris_casual_progress is 'Private per-device snapshots, not verified. Compact rune counts by family, rarity and level; no competitive use.';
comment on table public.aetheris_casual_battles is 'Unverified end-of-battle receipts. Never use these for trusted rewards or rankings.';
