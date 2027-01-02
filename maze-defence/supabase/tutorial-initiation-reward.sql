-- One-time casual tutorial reward. Account progress itself remains client-reported.
-- The receipt is kept independently of replaceable account snapshots.
create table public.aetheris_tutorial_rewards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now()
);
alter table public.aetheris_tutorial_rewards enable row level security;
revoke all on public.aetheris_tutorial_rewards from public, anon, authenticated;
grant select, insert on public.aetheris_tutorial_rewards to authenticated;
create policy tutorial_reward_read on public.aetheris_tutorial_rewards
  for select to authenticated using ((select auth.uid()) = user_id);
create policy tutorial_reward_insert on public.aetheris_tutorial_rewards
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- A guest reward imported by the existing account-sync path also consumes the
-- account entitlement. coopClaims is the existing persisted numeric receipt map.
create function aetheris_private.record_tutorial_reward() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.snapshot #>> '{abyss,coopClaims,tutorial:initiation:v1}' = '15' then
    insert into public.aetheris_tutorial_rewards (user_id)
    values (new.user_id) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function aetheris_private.record_tutorial_reward() from public, anon, authenticated;
create trigger account_progress_tutorial_reward
  after insert or update on public.aetheris_account_progress
  for each row execute function aetheris_private.record_tutorial_reward();

-- Atomic with inventory and revision update; RLS limits every read/write to
-- the authenticated owner. The five drops use the game's existing Common
-- rune generator, not a new economy or a verified leaderboard reward.
create function public.aetheris_claim_tutorial_reward(p_revision bigint, p_runes jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  saved public.aetheris_account_progress%rowtype;
  claims jsonb;
  next_snapshot jsonb;
begin
  if uid is null then raise exception 'Sign in required'; end if;
  select * into saved from public.aetheris_account_progress where user_id = uid for update;
  if not found then return jsonb_build_object('status', 'sync_required'); end if;
  if exists (select 1 from public.aetheris_tutorial_rewards where user_id = uid) then
    return jsonb_build_object('status', 'already_claimed');
  end if;
  if saved.snapshot #>> '{abyss,coopClaims,tutorial:initiation:v1}' = '15' then
    insert into public.aetheris_tutorial_rewards (user_id) values (uid) on conflict (user_id) do nothing;
    return jsonb_build_object('status', 'already_claimed');
  end if;
  if saved.revision <> p_revision then return jsonb_build_object('status', 'sync_required'); end if;
  if jsonb_typeof(p_runes) is distinct from 'array' then raise exception 'Invalid tutorial drops'; end if;
  if jsonb_array_length(p_runes) <> 5 or exists (
      select 1 from jsonb_array_elements(p_runes) r
      where jsonb_typeof(r) is distinct from 'object'
        or r->>'rarity' is distinct from 'Common' or r->>'level' is distinct from '1'
        or coalesce(r->>'id','') = '' or length(r->>'id') > 100
        or coalesce(r->>'family','') = '' or coalesce(r->>'name','') = ''
        or jsonb_typeof(r->'affixes') is distinct from 'array'
    ) or (select count(distinct r->>'id') from jsonb_array_elements(p_runes) r) <> 5 then
    raise exception 'Expected five distinct level-one Common runes';
  end if;
  if jsonb_typeof(saved.snapshot #> '{abyss,runes}') is distinct from 'array' then
    raise exception 'Invalid account rune inventory';
  end if;
  if exists (select 1 from jsonb_array_elements(saved.snapshot #> '{abyss,runes}') old
      join jsonb_array_elements(p_runes) new on old->>'id' = new->>'id') then
    raise exception 'Rune ID already exists';
  end if;
  claims := coalesce(saved.snapshot #> '{abyss,coopClaims}', '{}'::jsonb);
  if jsonb_typeof(claims) is distinct from 'object' then raise exception 'Invalid reward receipts'; end if;
  next_snapshot := jsonb_set(saved.snapshot, '{abyss,runes}', (saved.snapshot #> '{abyss,runes}') || p_runes);
  next_snapshot := jsonb_set(next_snapshot, '{abyss,coopClaims}', claims || jsonb_build_object('tutorial:initiation:v1', 15));
  update public.aetheris_account_progress set revision = saved.revision + 1, snapshot = next_snapshot
    where user_id = uid and revision = saved.revision;
  -- The AFTER trigger inserts the permanent receipt in this same transaction.
  return jsonb_build_object('status', 'claimed', 'revision', saved.revision + 1);
end;
$$;
revoke all on function public.aetheris_claim_tutorial_reward(bigint,jsonb) from public, anon, authenticated;
grant execute on function public.aetheris_claim_tutorial_reward(bigint,jsonb) to authenticated;
