-- Aetheris TD: cloud rune foundation, V7.4 rules.
-- Apply once to the dedicated game project. No client reward minting.
begin;
create schema if not exists aetheris_private;
revoke all on schema aetheris_private from public, anon, authenticated;
grant usage on schema aetheris_private to service_role;

create table public.aetheris_rune_catalog (
 family text primary key, tower_name text not null, affix_pool text[] not null,
 legendary_name text not null, legendary_affix text not null,
 unique_name text not null, unique_affix text not null, unique_value numeric not null check(unique_value > 0)
);
insert into public.aetheris_rune_catalog values
('arrow','Arrow Tower',array['haste','crit','multi'],'Echo Volley','proc_echo','Eye of the Abyss','proc_ricochet',1),
('cannon','Cannon',array['damage','splash','haste'],'Thunder Shell','proc_shell','Worldbreaker','proc_quake',1),
('flame','Fire Tower',array['damage','dot','haste'],'Ember Covenant','proc_embers','Eternal Ember','proc_combust',1),
('flamejet','Flamethrower',array['damage','cone','dot','haste'],'Wildfire Jet','proc_wildfire','Dragon Breath','proc_dragon',1),
('ice','Ice Tower',array['slow','damage','range','haste'],'Glacial Prison','proc_prison','Heart of Winter','proc_winter',1),
('poison','Poison Tower',array['dot','magicPierce','range','haste'],'Venom Bloom','proc_bloom','Plagueheart','proc_plague',1),
('shock','Lightning Tower',array['chains','damage','haste'],'Thunder Fork','proc_fork','Stormheart','proc_storm',1),
('antiair','Anti-air Tower',array['haste','damage','range'],'Flak Barrage','proc_flak','Starfall','proc_starfall',1),
('blade','Blade Tower',array['damage','haste','crit'],'Reaper''s Edge','proc_reaper','Bloodmoon Edge','proc_bloodmoon',1),
('burning','Burning Tower',array['damage','dot','haste'],'Cinder Nova','proc_cinder','Sun Eater','proc_sun',1),
('shackle','Shackle Tower',array['ground','range','haste'],'Thunder Chains','proc_bindshock','Chains of Oblivion','proc_oblivion',1);

create table public.aetheris_runewords (
 id text primary key, name text not null, recipe jsonb not null check(jsonb_typeof(recipe)='array' and jsonb_array_length(recipe) between 2 and 6),
 bonuses jsonb not null check(jsonb_typeof(bonuses)='object'), description text not null
);
insert into public.aetheris_runewords values
('quickdraw','Quickdraw','["arrow:Common","arrow:Uncommon"]'::jsonb,'{"arrow":{"haste":0.3,"crit":0.05}}'::jsonb,'Arrow towers: +30% attack speed and +5 percentage points critical chance.'),
('blackpowder','Black Powder','["cannon:Common","flame:Uncommon"]'::jsonb,'{"cannon":{"splash":0.3},"flame":{"dot":0.25}}'::jsonb,'Cannons: +30% blast radius. Fire towers: +25% burn DPS.'),
('frostbite','Frostbite','["ice:Common","blade:Uncommon"]'::jsonb,'{"ice":{"slow":0.1},"blade":{"word_chilled":0.5}}'::jsonb,'Ice towers: +10 percentage points slow. Blade attacks deal 50% more damage to slowed or stunned enemies.'),
('venomfang','Venomfang','["poison:Uncommon","arrow:Rare"]'::jsonb,'{"poison":{"dot":0.3},"arrow":{"word_poisoned":0.5}}'::jsonb,'Poison towers: +30% poison DPS. Arrow attacks deal 50% more damage to poisoned enemies.'),
('skywarden','Sky Warden','["shackle:Common","antiair:Rare"]'::jsonb,'{"shackle":{"bindCount":1},"antiair":{"damage":0.4,"range":0.2}}'::jsonb,'Shackles bind one extra target. Anti-air attacks gain +40% damage and +20% range.'),
('frostfire','Frostfire','["ice:Rare","flame:Rare","flamejet:Uncommon"]'::jsonb,'{"ice":{"duration":0.5},"flame":{"word_chilled":0.6},"flamejet":{"word_chilled":0.6}}'::jsonb,'Ice towers slow for 50% longer. Fire and Flamethrower attacks deal 60% more damage to slowed or stunned enemies.'),
('thunderforge','Thunderforge','["cannon:Rare","shock:Legendary","blade:Rare"]'::jsonb,'{"shock":{"chains":2},"cannon":{"word_stunned":0.75},"blade":{"word_stunned":0.75}}'::jsonb,'Lightning chains two extra times. Cannon and Blade attacks deal 75% more damage to stunned enemies.'),
('infernalpact','Infernal Pact','["flame:Legendary","burning:Rare","flamejet:Legendary"]'::jsonb,'{"flame":{"dot":0.5,"word_burning":0.5},"burning":{"dot":0.5,"word_burning":0.5},"flamejet":{"dot":0.5,"word_burning":0.5}}'::jsonb,'All three fire tower families gain +50% burn DPS and deal 50% more hit damage to burning enemies.'),
('winterstorm','Winterstorm','["ice:Unique","shock:Legendary","ice:Rare"]'::jsonb,'{"ice":{"slow":0.15},"shock":{"chains":3,"word_chilled":1}}'::jsonb,'Ice: +15 percentage points slow. Lightning: +3 chain targets and double hit damage against chilled or stunned enemies.'),
('apocalypse','Apocalypse','["cannon:Unique","flame:Legendary","poison:Rare","shock:Unique"]'::jsonb,'{"cannon":{"splash":0.7},"flame":{"dot":0.6},"poison":{"dot":0.6},"shock":{"chains":3,"damage":0.5}}'::jsonb,'Cannon: +70% splash radius; Fire and Poison: +60% damage over time; Lightning: +3 chains and +50% damage.'),
('deathmarch','Death March','["blade:Unique","poison:Legendary","arrow:Rare","blade:Rare"]'::jsonb,'{"blade":{"damage":0.5,"crit":0.15,"word_poisoned":1},"arrow":{"word_poisoned":1},"poison":{"dot":0.5}}'::jsonb,'Blade: +50% damage and +15 percentage points critical chance. Arrow and Blade deal double hit damage to poisoned enemies; Poison gains +50% DPS.'),
('abyssalreign','Abyssal Reign','["arrow:Unique","cannon:Legendary","ice:Rare","poison:Rare","shock:Legendary","burning:Unique"]'::jsonb,'{"arrow":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"cannon":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"flame":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"flamejet":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"ice":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"poison":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"shock":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"antiair":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"blade":{"damage":0.35,"haste":0.25,"word_afflicted":0.5},"burning":{"damage":0.35,"haste":0.25,"word_afflicted":0.5}}'::jsonb,'Six-rune grand word: all damaging tower families gain +35% damage, +25% attack speed and deal 50% more hit damage to enemies with burn, poison, slow or stun.');
alter table public.aetheris_runewords enable row level security;
revoke all on public.aetheris_runewords from public,anon,authenticated;
grant select on public.aetheris_runewords to anon,authenticated,service_role;
create policy aetheris_runewords_read on public.aetheris_runewords for select to anon,authenticated using(true);

create table public.aetheris_rune_odds (
 depth integer primary key check(depth >= 0), weights numeric[] not null check(cardinality(weights)=5)
);
insert into public.aetheris_rune_odds values
(0,array[72,23,5,0,0]::numeric[]),
(10,array[55,30,13,2,0]::numeric[]),
(20,array[38,35,20,7,0]::numeric[]),
(30,array[24,31,30,14,1]::numeric[]),
(50,array[10,20,38,28,4]::numeric[]),
(75,array[4,12,34,40,10]::numeric[]),
(100,array[1,6,28,48,17]::numeric[]),
(200,array[1,4,23,49,23]::numeric[]),
(300,array[1,3,16,50,30]::numeric[]);

-- Only trusted game validation code can write verified run receipts.
-- Keep receipts private; one completion receipt and one reward per run.
create table aetheris_private.verified_runs (
 run_id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
 floor smallint not null check(floor between 1 and 10),
 depth integer not null check(depth between 1 and 1000000),
 verified_at timestamptz not null default now(), claimed_at timestamptz
);

create table public.aetheris_rune_inventory (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null references aetheris_private.verified_runs(run_id) on delete cascade,
 family text not null references public.aetheris_rune_catalog(family),
 rarity smallint not null check(rarity between 0 and 4),
 name text not null, affixes jsonb not null check(jsonb_typeof(affixes)='array'),
 floor smallint not null check(floor between 1 and 10),
 depth integer not null check(depth > 0),
 created_at timestamptz not null default now(),
 check(rarity < 3 or floor >= 5),
 check(rarity < 4 or floor >= 7),
 unique(user_id,id,rarity)
);
create index aetheris_inventory_run on public.aetheris_rune_inventory(run_id);
create index aetheris_inventory_family on public.aetheris_rune_inventory(family);
-- Six flexible slots, not six fixed-rarity slots. For capped rarities, bucket 1/2
-- plus the unique constraint makes a third impossible, even under concurrency.
create table public.aetheris_rune_loadout (
 user_id uuid not null references auth.users(id) on delete cascade,
 slot smallint not null check(slot between 1 and 6),
 rune_id uuid not null, rarity smallint not null check(rarity between 0 and 4),
 rarity_bucket smallint,
 primary key(user_id,slot), unique(user_id,rune_id),
 unique(user_id,rarity,rarity_bucket),
 foreign key(user_id,rune_id,rarity) references public.aetheris_rune_inventory(user_id,id,rarity) on delete cascade,
 check((rarity < 3 and rarity_bucket is null) or
       (rarity >= 3 and rarity_bucket is not null and rarity_bucket between 1 and 2))
);
alter table public.aetheris_rune_catalog enable row level security;
alter table public.aetheris_rune_odds enable row level security;
alter table public.aetheris_rune_inventory enable row level security;
alter table public.aetheris_rune_loadout enable row level security;
alter table aetheris_private.verified_runs enable row level security;
revoke all on public.aetheris_rune_catalog,public.aetheris_rune_odds,public.aetheris_rune_inventory,public.aetheris_rune_loadout from public,anon,authenticated;
grant select on public.aetheris_rune_catalog,public.aetheris_rune_odds to anon,authenticated;
grant select on public.aetheris_rune_inventory to authenticated;
grant select,insert,update,delete on public.aetheris_rune_loadout to authenticated;
grant select,insert,update,delete on public.aetheris_rune_inventory,public.aetheris_rune_loadout,aetheris_private.verified_runs to service_role;
grant select on public.aetheris_rune_catalog,public.aetheris_rune_odds to service_role;
create policy aetheris_catalog_read on public.aetheris_rune_catalog for select to anon,authenticated using(true);
create policy aetheris_odds_read on public.aetheris_rune_odds for select to anon,authenticated using(true);
create policy aetheris_inventory_owner on public.aetheris_rune_inventory for select to authenticated using((select auth.uid())=user_id);
create policy aetheris_loadout_read on public.aetheris_rune_loadout for select to authenticated using((select auth.uid())=user_id);
create policy aetheris_loadout_insert on public.aetheris_rune_loadout for insert to authenticated with check((select auth.uid())=user_id);
create policy aetheris_loadout_update on public.aetheris_rune_loadout for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy aetheris_loadout_delete on public.aetheris_rune_loadout for delete to authenticated using((select auth.uid())=user_id);

create function public.aetheris_drop_odds(p_depth integer,p_floor integer)
returns numeric[] language plpgsql stable security invoker set search_path='' as $$
declare d numeric; lo public.aetheris_rune_odds%rowtype; hi public.aetheris_rune_odds%rowtype; a numeric[]; i integer; t numeric;
begin
 if p_floor is null or p_depth is null or p_floor not between 1 and 10 or p_depth < 0 then raise exception 'Invalid floor or depth'; end if;
 d:=least(300::numeric,p_depth::numeric+(p_floor-1)*5);
 select * into lo from public.aetheris_rune_odds where depth<=d order by depth desc limit 1;
 select * into hi from public.aetheris_rune_odds where depth>=d order by depth limit 1;
 t:=case when hi.depth=lo.depth then 0 else (d-lo.depth)/(hi.depth-lo.depth) end;
 a:=array[0,0,0,0,0]::numeric[];
 for i in 1..5 loop a[i]:=lo.weights[i]+(hi.weights[i]-lo.weights[i])*t; end loop;
 if p_floor<5 then a[3]:=a[3]+a[4]+a[5];a[4]:=0;a[5]:=0;
 elsif p_floor<7 then a[4]:=a[4]+a[5];a[5]:=0; end if;
 return a;
end $$;
revoke all on function public.aetheris_drop_odds(integer,integer) from public,anon,authenticated;
grant execute on function public.aetheris_drop_odds(integer,integer) to anon,authenticated,service_role;

-- Reward settlement requires an existing receipt from a TRUSTED verifier.
-- A browser-submitted depth is not proof of a completed run.
-- This function is private, invoker-only, and has no client execute grant.
create function aetheris_private.award_runes(p_run uuid)
returns setof public.aetheris_rune_inventory language plpgsql security invoker set search_path='' as $$
declare v_run aetheris_private.verified_runs%rowtype; c public.aetheris_rune_catalog%rowtype; a numeric[];
 r numeric; rarity_index integer; i integer; j integer; n integer; k text; v numeric; attrs jsonb; pool text[]; prefix text[];
begin
 select * into v_run from aetheris_private.verified_runs where run_id=p_run for update;
 if not found then raise exception 'No verified run'; end if;
 if v_run.claimed_at is not null then return query select * from public.aetheris_rune_inventory where run_id=p_run order by id; return; end if;
 a:=public.aetheris_drop_odds(v_run.depth,v_run.floor);
 prefix:=array['Faint','Tempered','Runed','Abyssal'];
 for n in 1..least(5,1+v_run.depth/20) loop
  r:=random()*100; rarity_index:=0;
  for i in 1..5 loop
   if a[i]>0 then rarity_index:=i-1; exit when r<a[i]; r:=r-a[i]; end if;
  end loop;
  select * into c from public.aetheris_rune_catalog order by random() limit 1;
  pool:=c.affix_pool;attrs:='[]'::jsonb;
  for j in 1..least(case when rarity_index>=3 then 3 else rarity_index+1 end,cardinality(pool)) loop
   i:=1+floor(random()*cardinality(pool))::integer;k:=pool[i];pool:=array_remove(pool,k);
   v:=case when k in ('multi','chains','bindCount') then case when rarity_index>=3 then 2 else 1 end else round((0.035+rarity_index*0.035+random()*0.035)::numeric,2) end;
   attrs:=attrs||jsonb_build_array(jsonb_build_array(k,v));
  end loop;
  if rarity_index=4 then attrs:=attrs||jsonb_build_array(jsonb_build_array(c.unique_affix,c.unique_value)); elsif rarity_index=3 then attrs:=attrs||jsonb_build_array(jsonb_build_array(c.legendary_affix,1)); end if;
  insert into public.aetheris_rune_inventory(user_id,run_id,family,rarity,name,affixes,floor,depth)
   values(v_run.user_id,p_run,c.family,rarity_index,case when rarity_index=4 then c.unique_name when rarity_index=3 then c.legendary_name else prefix[rarity_index+1]||' '||replace(c.tower_name,' Tower','')||' Rune' end,attrs,v_run.floor,v_run.depth);
 end loop;
 update aetheris_private.verified_runs set claimed_at=now() where run_id=p_run;
 return query select * from public.aetheris_rune_inventory where run_id=p_run order by id;
end $$;
revoke all on function aetheris_private.award_runes(uuid) from public,anon,authenticated;
grant execute on function aetheris_private.award_runes(uuid) to service_role;
commit;
