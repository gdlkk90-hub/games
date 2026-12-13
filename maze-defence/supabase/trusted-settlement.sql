-- Verified outcome settlement. This does not validate the browser simulation.
create table public.aetheris_player_stats(
 user_id uuid primary key references auth.users(id) on delete cascade,
 battles bigint not null default 0, wins bigint not null default 0, kills bigint not null default 0,
 boss_kills bigint not null default 0, structures bigint not null default 0, abyss_runs bigint not null default 0,
 deepest_wave integer not null default 0, unlocked_floor smallint not null default 1 check(unlocked_floor between 1 and 10),
 shards bigint not null default 0, updated_at timestamptz not null default now()
);
alter table public.aetheris_player_stats enable row level security;
revoke all on public.aetheris_player_stats from public,anon,authenticated;
grant select on public.aetheris_player_stats to authenticated;
grant select,insert,update,delete on public.aetheris_player_stats to service_role;
create policy aetheris_stats_owner on public.aetheris_player_stats for select to authenticated using((select auth.uid())=user_id);
create table aetheris_private.verified_outcomes(
 run_id uuid primary key references public.aetheris_verified_scores(run_id) on delete cascade,
 kills integer not null check(kills>=0), boss_kills integer not null check(boss_kills between 0 and kills),
 structures integer not null check(structures>=0), challenge_key text,
 challenge_id text references public.aetheris_challenge_catalog(id),
 settled_at timestamptz,
 check((challenge_key is null)=(challenge_id is null))
);
alter table aetheris_private.verified_outcomes enable row level security;
revoke all on aetheris_private.verified_outcomes from public,anon,authenticated;
grant select,insert,update,delete on aetheris_private.verified_outcomes to service_role;
create function aetheris_private.refresh_achievements(p_user uuid)
returns void language plpgsql security invoker set search_path='' as $awards$
begin
 insert into public.aetheris_player_achievements as pa(user_id,achievement_id,progress,unlocked_at)
 select p_user,c.id,x.progress,case when x.progress>=c.target then now() end
 from (
 select 'first_blood' as id,kills as progress from public.aetheris_player_stats where user_id=p_user
 union all select 'slayer',kills from public.aetheris_player_stats where user_id=p_user
 union all select 'boss_hunter',boss_kills from public.aetheris_player_stats where user_id=p_user
 union all select 'architect',structures from public.aetheris_player_stats where user_id=p_user
 union all select 'first_victory',wins from public.aetheris_player_stats where user_id=p_user
 union all select 'eternal_defender',deepest_wave from public.aetheris_player_stats where user_id=p_user
 union all select 'dungeon_explorer',abyss_runs from public.aetheris_player_stats where user_id=p_user
 union all select 'darkness',unlocked_floor from public.aetheris_player_stats where user_id=p_user
 union all select 'unstoppable',unlocked_floor from public.aetheris_player_stats where user_id=p_user
 union all select 'relic_hunter',count(*) from public.aetheris_rune_inventory where user_id=p_user and rarity=3
 union all select 'chosen',count(*) from public.aetheris_rune_inventory where user_id=p_user and rarity=4
 union all select 'rune_master',coalesce(max(level),0) from public.aetheris_rune_inventory where user_id=p_user
 union all select 'completionist',count(distinct (family,rarity)) from public.aetheris_rune_inventory where user_id=p_user
 union all select 'bronze_start',count(*) from public.aetheris_challenge_medals where user_id=p_user
 union all select 'gold_ten',count(*) from public.aetheris_challenge_medals where user_id=p_user and challenge_key=challenge_id and medal>=3
 union all select 'platinum_first',count(*) from public.aetheris_challenge_medals where user_id=p_user and medal=4
 union all select 'challenge_master',count(*) from public.aetheris_challenge_medals where user_id=p_user and challenge_key=challenge_id and medal>=3
 union all select 'daily_first',count(*) from public.aetheris_challenge_medals where user_id=p_user and challenge_key like 'daily-%'
 union all select 'weekly_first',count(*) from public.aetheris_challenge_medals where user_id=p_user and challenge_key like 'weekly-%'
 ) x join public.aetheris_achievement_catalog c on c.id=x.id
 on conflict(user_id,achievement_id) do update set progress=greatest(pa.progress,excluded.progress),unlocked_at=coalesce(pa.unlocked_at,excluded.unlocked_at),updated_at=now();
end $awards$;
revoke all on function aetheris_private.refresh_achievements(uuid) from public,anon,authenticated;
grant execute on function aetheris_private.refresh_achievements(uuid) to service_role;
create function aetheris_private.settle_verified_outcome(p_run uuid)
returns boolean language plpgsql security invoker set search_path='' as $settle$
declare o aetheris_private.verified_outcomes%rowtype; s public.aetheris_verified_scores%rowtype; c public.aetheris_challenge_catalog%rowtype; m smallint; d date; days integer; idx integer; expected text; rotation text[]:=array['frontier25','fast','fortress','lottery','glass','horde25','maze','bossrush','power','finalstand','inflation','chaos'];
begin
 select * into o from aetheris_private.verified_outcomes where run_id=p_run for update;
 if not found then raise exception 'No trusted outcome'; end if;
 if o.settled_at is not null then return false; end if;
 select * into strict s from public.aetheris_verified_scores where run_id=p_run;
 if (s.mode='challenge') is distinct from (o.challenge_key is not null) then raise exception 'Challenge mismatch'; end if;
 if o.challenge_key is not null then
  select * into strict c from public.aetheris_challenge_catalog where id=o.challenge_id;
  if o.challenge_key<>o.challenge_id then
   if o.challenge_key !~ '^(daily|weekly)-[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'Invalid challenge instance'; end if;
   d:=substring(o.challenge_key from position('-' in o.challenge_key)+1)::date;
   days:=d-date '1970-01-01';
   if o.challenge_key like 'weekly-%' then
    if extract(isodow from d)<>1 then raise exception 'Invalid weekly start';end if;
    idx:=floor(days::numeric/7)::integer+5;
   else idx:=days;end if;
   expected:=rotation[((idx%12+12)%12)+1];
   if expected<>o.challenge_id then raise exception 'Invalid rotation';end if;
  end if;
  if s.map<>c.rules->>'map' or s.difficulty<>c.rules->>'difficulty' or s.waves>c.target_waves or (s.won and s.waves<>c.target_waves) then raise exception 'Invalid verified challenge result'; end if;
  m:=public.aetheris_medal_rank(s.waves,c.target_waves,s.won,s.elapsed_ms);
  if m>0 then
   insert into public.aetheris_challenge_medals as cm(user_id,challenge_key,challenge_id,medal,waves,elapsed_ms,run_id)
   values(s.user_id,o.challenge_key,o.challenge_id,m,s.waves,s.elapsed_ms,p_run)
   on conflict(user_id,challenge_key) do update set medal=excluded.medal,waves=excluded.waves,elapsed_ms=excluded.elapsed_ms,run_id=excluded.run_id,earned_at=now()
   where (excluded.medal,excluded.waves,-excluded.elapsed_ms)>(cm.medal,cm.waves,-cm.elapsed_ms);
  end if;
 end if;
 insert into public.aetheris_player_stats as ps(user_id,battles,wins,kills,boss_kills,structures,abyss_runs,deepest_wave,unlocked_floor,shards)
 values(s.user_id,1,case when s.won and s.mode='campaign' then 1 else 0 end,o.kills,o.boss_kills,o.structures,case when s.mode='abyss' then 1 else 0 end,case when s.mode='abyss' then s.waves else 0 end,case when s.mode='abyss' and s.waves>=30 then least(10,s.abyss_floor+1) else 1 end,case when s.mode='abyss' then s.waves::bigint*s.abyss_floor+o.boss_kills::bigint*3 else 0 end)
 on conflict(user_id) do update set battles=ps.battles+1,wins=ps.wins+excluded.wins,kills=ps.kills+excluded.kills,boss_kills=ps.boss_kills+excluded.boss_kills,structures=ps.structures+excluded.structures,abyss_runs=ps.abyss_runs+excluded.abyss_runs,deepest_wave=greatest(ps.deepest_wave,excluded.deepest_wave),unlocked_floor=greatest(ps.unlocked_floor,excluded.unlocked_floor),shards=ps.shards+excluded.shards,updated_at=now();
 if s.mode='abyss' then
  insert into aetheris_private.verified_runs(run_id,user_id,floor,depth) values(p_run,s.user_id,s.abyss_floor,s.waves) on conflict(run_id) do nothing;
  perform aetheris_private.award_runes(p_run);
 end if;
 perform aetheris_private.refresh_achievements(s.user_id);
 update aetheris_private.verified_outcomes set settled_at=now() where run_id=p_run;
 return true;
end $settle$;
revoke all on function aetheris_private.settle_verified_outcome(uuid) from public,anon,authenticated;
grant execute on function aetheris_private.settle_verified_outcome(uuid) to service_role;
comment on function aetheris_private.settle_verified_outcome(uuid) is 'Consumes an independently verified result exactly once. Never expose an endpoint that creates trusted outcomes from client claims.';
